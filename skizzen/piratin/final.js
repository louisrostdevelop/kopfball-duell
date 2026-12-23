// Käpt'n Welle, Endfassung: Ihre Haare sind das Meer, ihr Piratenhut ist das Schiff darauf.
// Einheit in allen Kopfteilen: Kopfradius, Kopfmitte 0,0, Blick nach +x (dir spiegelt).
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { skinGrad } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const HAUT = { skin: "#d99a6c" }, ROT = "#ee2f4f", GOLD = "#ffc933", HOLZ = "#95502c", CREME = "#fff6dc", KLAPPE = "#241a44", MUND = "#7a1f2b", FISCH = "#ff9a2e", NASS = "#8fe6ff";
const LW = 0.085, RAND = LW * 2.8;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ph = (k, a, b) => cl((k - a) / (b - a)), sm = v => { v = cl(v); return v * v * (3 - 2 * v); }, mix = (a, b, p) => a + (b - a) * p;
const jit = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
const linie = (c, w, col, f) => { c.beginPath(); f(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const form = (c, fill, w, f) => { c.beginPath(); f(c); c.fillStyle = fill; c.fill(); if (w) stroke(c, w); };

// Seegang je Stimmung: Wasser hell/dunkel, Wellenhöhe, Tempo, Schiff (Neigung, Tiefgang), Wind im Segel
const SEE = {
  "":    { hell: "#4cc6f7", tief: "#0a72bd", amp: 0.03, v: 2.2, neig: 0, tiefer: 0, wind: 0.5 },
  happy: { hell: "#7be6fb", tief: "#0b8ec6", amp: 0.04, v: 5, neig: -0.05, tiefer: 0, wind: 0.8 },
  sad:   { hell: "#b9cad9", tief: "#5b7894", amp: 0.012, v: 1.1, neig: -0.17, tiefer: 0.05, wind: 0 },
  angry: { hell: "#5a6cff", tief: "#2c239c", amp: 0.055, v: 6, neig: -0.16, tiefer: 0.02, wind: 1 },
};

// ---------- Schiff: Nullpunkt = Mitte der Wasserlinie, Bug bei +x ----------
// Heck: kantiges Achterdeck. Bug: spitz hochgezogen.
const BORD = c => { c.moveTo(-1.17, -0.8); c.lineTo(-0.8, -0.78); c.lineTo(-0.72, -0.45); c.quadraticCurveTo(0, -0.24, 0.55, -0.4); c.quadraticCurveTo(0.95, -0.52, 1.28, -0.84); };
const RUMPF = c => { BORD(c); c.bezierCurveTo(1.22, -0.35, 1.02, 0.02, 0.72, 0.16); c.lineTo(-0.7, 0.16); c.bezierCurveTo(-0.96, 0.04, -1.08, -0.22, -1.17, -0.8); c.closePath(); };
// g: Größe des Segels (1 = Hut), hiss: 0 gerefft .. 1 voll
const segelMass = (g, hiss) => ({ b: 0.5 * g, o: -0.29 - 0.6 * g, h: 0.6 * g * hiss });
function SEGEL(c, M, wind, t) {
  const { b, o, h } = M, y = o + h, z = Math.sin(t * 5) * 0.02 * wind * b / 0.5, w = wind * 0.15 * b / 0.5 + z, u = b * 0.8; // oben breiter als unten
  if (wind <= 0.01) { c.moveTo(-b, o); c.lineTo(b, o); c.quadraticCurveTo(b * 0.7, o + h * 0.5, b * 0.82, y - h * 0.05); c.quadraticCurveTo(b * 0.45, y - h * 0.2, b * 0.1, y); c.quadraticCurveTo(-b * 0.4, y - h * 0.22, -b * 0.8, y); c.quadraticCurveTo(-b * 0.66, o + h * 0.5, -b, o); }
  else { c.moveTo(-b, o); c.lineTo(b, o); c.quadraticCurveTo(b * 0.98 + w, o + h * 0.5, u, y); c.quadraticCurveTo(w * 0.6, y - h * 0.12 * wind, -u, y); c.quadraticCurveTo(-b * 0.86 + w * 0.55, o + h * 0.5, -b, o); }
  c.closePath();
}
function WIMPEL(c, M, wind, t) {
  const y = M.o - 0.15, s = M.b / 0.5 * 0.5 + 0.5, w = Math.sin(t * 6) * 0.03 * wind;
  c.moveTo(0, y); if (wind <= 0.01) { c.quadraticCurveTo(-0.13, y + 0.03, -0.14, y + 0.24); c.lineTo(0, y + 0.17); } else { c.quadraticCurveTo(-0.16 * s, y - 0.02 + w, -0.38 * s, y + 0.07 - w); c.quadraticCurveTo(-0.16 * s, y + 0.12 + w, 0, y + 0.16 * s); } c.closePath();
}
const MAST = (c, M) => { c.moveTo(0, -0.2); c.lineTo(0, M.o - 0.15); };
function takelage(c, lw, M, wind, t, weiss, neig = 0, klein = false) { // M.x: Mast versetzt
  c.save(); c.translate(M.x || 0, 0);
  if (weiss) { linie(c, weiss, "#fff", c => { SEGEL(c, M, wind, t); WIMPEL(c, M, wind, t); MAST(c, M); }); c.restore(); return; }
  linie(c, lw * 2.3, INK, c => MAST(c, M)); if (!klein) linie(c, lw * 0.9, "#c98a55", c => MAST(c, M));
  form(c, GOLD, lw * 0.7, c => WIMPEL(c, M, wind, t));
  form(c, ROT, 0, c => SEGEL(c, M, wind, t));
  const g = M.b / 0.5, s = (klein ? 0.19 : 0.16) * g * Math.min(1, M.h / (0.45 * g));
  if (!klein) linie(c, 0.05 * g, "rgba(255,255,255,.5)", c => { c.moveTo(-0.4 * g, M.o + 0.085 * g); c.lineTo(-0.08, M.o + 0.085 * g); });
  if (s > 0.03) { // Schatzkreuz: steht immer gerade, auch wenn das Schiff kippt
    c.save(); c.translate(wind * 0.05 * g, M.o + Math.min(M.h, M.sicht || 9) * 0.5); c.rotate(-neig * 0.7); linie(c, (klein ? 0.2 : 0.14) * g, CREME, c => { c.moveTo(-s, -s); c.lineTo(s, s); c.moveTo(s, -s); c.lineTo(-s, s); }); c.restore();
  }
  c.beginPath(); SEGEL(c, M, wind, t); stroke(c, lw * 0.85); c.restore();
}
function rumpf(c, lw, weiss, luken, t) {
  if (weiss) { linie(c, weiss, "#fff", RUMPF); return; }
  const g = c.createLinearGradient(0, -0.6, 0, 0.16); g.addColorStop(0, shade(HOLZ, 0.12)); g.addColorStop(1, shade(HOLZ, -0.35));
  c.save(); c.beginPath(); RUMPF(c); c.fillStyle = g; c.fill(); c.clip(); linie(c, 0.32, INK, BORD); linie(c, 0.24, GOLD, BORD); c.restore();
  c.beginPath(); RUMPF(c); stroke(c, lw);
  if (lw < 0.095) for (const x of lw > 0.08 ? [-0.5, 0.5] : [-0.5, 0, 0.5]) { circ(c, x, -0.135 - x * x * 0.24, 0.055); c.fillStyle = luken ? "#ffe98a" : INK; c.fill(); c.lineWidth = lw * 0.5; c.strokeStyle = GOLD; c.stroke(); }
}
/** Ganzes Schiff frei im Raum, s = Pixel je Einheit; g Segelgröße, hiss Segel gesetzt 0..1 */
export function schiff(c, x, y, s, dir, neig, wind, t, g = 1, hiss = 1, lw = 0.075, mx = 0, nurRumpf = false) {
  const M = { ...segelMass(g, hiss), x: mx }; c.save(); c.translate(x, y); c.scale(dir * s, s); c.rotate(neig); c.lineJoin = c.lineCap = "round";
  if (!nurRumpf) { takelage(c, lw, M, wind, t, lw * 2.8); rumpf(c, lw, lw * 2.8); takelage(c, lw, M, wind, t, 0, neig); } rumpf(c, lw, 0, wind > 0.9, t); c.restore();
}

// ---------- Haar = Meer ----------
const wasser = (c, S, y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, S.hell); g.addColorStop(1, S.tief); return g; };
// Die eine große Haarwelle am Hinterkopf: läuft außen herunter und rollt sich unten zur Locke ein
function BRECHER(c, w, st) {
  const u = w + st * 0.5; c.moveTo(-0.5, -0.8); c.bezierCurveTo(-1.02, -0.74, -1.16, -0.32, -1.09, 0.06 + u);
  c.bezierCurveTo(-1.3, 0.08 + u, -1.42, 0.3 + u, -1.36, 0.56 + u); c.bezierCurveTo(-1.31, 0.86 + u, -1.05, 1.02 + w, -0.78, 1.0); c.quadraticCurveTo(-0.5, 1.02, -0.3, 0.95); c.closePath();
}
const LOCKE = (c, w, st) => { const u = w + st * 0.5; c.moveTo(-0.7, 0.88); c.bezierCurveTo(-0.96, 0.92 + w, -1.2, 0.84 + u, -1.2, 0.6 + u); c.bezierCurveTo(-1.2, 0.4 + u, -0.98, 0.42 + u, -0.99, 0.58 + u); c.quadraticCurveTo(-1.0, 0.68 + u, -1.08, 0.64 + u); };
// Haar oben: mit Schiff eine flache Kappe, ohne Schiff (z = 1) drei rollende Wellenkämme
function KUPPE(c, S, t, z) {
  c.moveTo(-0.9, -0.57); c.lineTo(-0.94, -0.62);
  const K = [[-0.94, -0.62, -0.42, -1.1], [-0.38, -0.95, 0.22, -1.27], [0.2, -1.0, 0.72, -1.02]], E = [[-0.38, -0.95], [0.2, -1.0], [0.95, -0.6]];
  const Y = v => mix(-0.66 + (v + 0.66) * 0.15, v, z);
  K.forEach(([a, b, x, y], i) => { const s = Math.sin(t * S.v + i * 1.9) * S.amp * 0.8 * z, py = Y(y + s), [ex, ey] = E[i], v = 0.26 * mix(0.2, 1, z);
    c.bezierCurveTo(a + 0.02, Y(b) - v, x - 0.24, py - 0.05 * z, x, py); c.bezierCurveTo(x + 0.1, py + 0.02, x + 0.17 * z + 0.04, py + 0.08, x + 0.13 * z, py + 0.17 * z); c.quadraticCurveTo(x + 0.04, py + 0.12 * z, ex, Y(ey)); });
  c.lineTo(0.9, -0.57); c.closePath();
}
// Stirnwellen: drei Brecher mit Spitze nach vorn
function PONY(c, S, t, m) {
  const w = Math.sin(t * S.v) * S.amp * 0.55, d = m === "angry" ? 0.05 : m === "sad" ? 0.03 : 0;
  c.moveTo(1.06, -0.08); c.bezierCurveTo(0.92, -0.14, 0.84, -0.3, 0.8, -0.49);
  c.quadraticCurveTo(0.79, -0.42, 0.82 + w, -0.35 + d); c.quadraticCurveTo(0.5, -0.31 + d, 0.38, -0.53);
  c.quadraticCurveTo(0.4, -0.43, 0.46 + w, -0.36 + d); c.quadraticCurveTo(0.06, -0.31 + d, -0.1, -0.53);
  c.quadraticCurveTo(-0.12, -0.42, -0.06 + w, -0.33 + d); c.quadraticCurveTo(-0.44, -0.26 + d, -0.62, -0.46);
  c.quadraticCurveTo(-0.66, -0.34, -0.6 + w, -0.2); c.quadraticCurveTo(-0.8, -0.2, -0.86, -0.28); c.bezierCurveTo(-0.84, -0.05, -0.88, 0.16, -1.05, 0.3);
}
const HUB = (S, t, x, z) => -0.67 - (1 - x * x) * (0.05 + 0.1 * z) + Math.sin(x * 7 - t * S.v) * (S.amp + 0.012);
function KANTE(c, S, t, z, neu) { // Wasseroberfläche vor dem Schiff, von links nach rechts
  for (let i = 0; i <= 8; i++) { const x = -0.98 + i * 0.245, y = HUB(S, t, x, z); if (!i) { if (neu) c.moveTo(x, y); else c.lineTo(x, y); } else c.quadraticCurveTo(x - 0.1, y - 0.07 - S.amp * 0.6, x, y); }
}
function MEER(c, S, t, m, z) { PONY(c, S, t, m); c.bezierCurveTo(-1.12, 0.0, -1.12, -0.4, -0.98, HUB(S, t, -0.98, z)); KANTE(c, S, t, z); c.bezierCurveTo(1.1, -0.45, 1.1, -0.25, 1.06, -0.08); c.closePath(); }

// ---------- Kopf ----------
const deck = (c, da) => { c.beginPath(); c.rect(-2, -3, 4, 2.5); if (da >= 1) { c.rect(-2, -0.51, 1.04, 0.8); c.rect(0.96, -0.51, 1, 0.8); } c.clip(); }; // Rumpf nie über dem Gesicht
/** Zusätzlich zu o: schiff 1 = auf dem Kopf (Standard), 0 = unterwegs (nur Meereshaar), dazwischen: taucht aus dem Haar wieder auf */
export function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, t = o.t || 0, m = o.mood || "", S = SEE[m] || SEE[""], da = cl(o.schiff ?? 1), fein = r > 22;
  const lw = Math.max(1.5 / r, LW), li = Math.min(lw, 0.1), rand = Math.min(lw, 0.11) * 2.8;
  const u6 = t % 6, lug = m || o.blink || u6 < 4 || u6 > 5.4 ? 0 : sm(Math.sin((u6 - 4) / 1.4 * Math.PI) * 2.5), lupf = m === "happy" ? 1 : lug * 0.62;
  const z = 1 - sm(da * 2), w = Math.sin(t * S.v * 0.8) * (0.015 + S.amp * 0.5), st = m === "sad" ? 0.12 : m === "angry" ? -0.08 : 0;
  // Auftauchen: wie ein Korken von unten, mit kurzem Nachwippen
  const auf = da >= 1 ? 1 : da <= 0 ? 0 : 1 - Math.exp(-6.5 * da) * Math.cos(da * 8), neig = S.neig + Math.sin(t * S.v * 0.9) * (0.02 + S.amp * 0.5), sy = -0.665 + S.tiefer + Math.sin(t * S.v) * S.amp * 0.4 + (1 - auf) * 0.95;
  const M = { ...segelMass(1, 1), x: 0.07 }, anBord = f => { c.save(); c.translate(m === "angry" ? -0.06 : 0, sy); c.rotate(neig); f(); c.restore(); };
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";
  // Sticker-Rand
  linie(c, rand, "#fff", c => BRECHER(c, w, st)); linie(c, rand, "#fff", c => { KUPPE(c, S, t, z); }); linie(c, rand, "#fff", c => MEER(c, S, t, m, z));
  if (da > 0) { c.save(); deck(c, da); anBord(() => { takelage(c, lw, M, S.wind, t, rand); rumpf(c, lw, rand); }); c.restore(); }
  circ(c, 0, 0, 1 + lw * 1.4); c.fillStyle = "#fff"; c.fill();
  // Haarwelle hinten
  const g = wasser(c, S, -0.95, 0.95);
  form(c, g, lw, c => BRECHER(c, w, st));
  if (fein) { // Schaumkante außen auf der Locke, innen die Rolle
    c.save(); c.beginPath(); BRECHER(c, w, st); c.clip(); const u = w + st * 0.5, P = [[-1.1, 0.03, 0.13], [-1.25, 0.12, 0.13], [-1.36, 0.27, 0.13], [-1.4, 0.45, 0.12], [-1.39, 0.61, 0.09]].map(([a, b, q]) => [a, b + u, q]); gischt(c, P, 0.045); c.restore();
    linie(c, lw * 0.75, INK, c => LOCKE(c, w, st)); c.beginPath(); BRECHER(c, w, st); stroke(c, lw);
  } else linie(c, 0.12, "#fff", c => { c.moveTo(-1.14, 0.2 + w); c.quadraticCurveTo(-1.28, 0.3 + w, -1.26, 0.52 + w); });
  // Haut und Gesicht
  circ(c, 0, 0, 1); c.fillStyle = INK; c.fill();
  c.save(); c.scale(dir, 1); circ(c, 0, 0, 1 - lw); c.fillStyle = skinGrad(c, HAUT, 0, 0, 1); c.fill(); c.restore();
  gesicht(c, li, m, t, o, dir, lupf, fein, S);
  // Haar oben, Schiff, Wasser davor
  form(c, g, lw, c => KUPPE(c, S, t, z));
  if (z > 0.3) linie(c, 0.07, "#fff", c => { for (const [a, b, e] of [[-0.74, -0.88, -0.44], [-0.16, -1.1, 0.18], [0.42, -0.95, 0.7]]) { c.moveTo(a, b * mix(0.9, 1, z)); c.quadraticCurveTo(a + 0.14, b - 0.1, e, b - (e > 0.5 ? 0.0 : 0.13) + 0.04); } });
  if (da > 0) { c.save(); deck(c, da); anBord(() => { takelage(c, li, M, S.wind, t, 0, neig, !fein); rumpf(c, li, 0, m === "angry", t); }); c.restore(); }
  c.save(); c.beginPath(); MEER(c, S, t, m, z); c.fillStyle = g; c.fill(); c.clip();
  const sch = m === "sad" ? 0.13 : 0.2; if (fein) linie(c, sch, "#fff", c => PONY(c, S, t, m)); linie(c, sch + 0.02, "#fff", c => KANTE(c, S, t, z, true)); c.restore();
  c.beginPath(); MEER(c, S, t, m, z); stroke(c, lw);
  if (da > 0.2 && m !== "sad" && fein) { const o = Math.sin(t * S.v) * 0.02; gischt(c, [[-0.99, -0.6 - o, 0.06], [-0.86, -0.7 - o, 0.09], [-0.7, -0.74 - o, 0.06], [0.74, -0.72 + o, 0.07], [0.88, -0.69 + o, 0.1], [1.0, -0.58 + o, 0.065]], lw * 0.7); } // Bugwelle
  if (da > 0 && da < 0.9) for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.3, p = cl(da * 1.25); tropfen(c, a * (1 + p * 0.8), -0.75 - Math.sin(p * Math.PI) * (0.5 + jit(i) * 0.25), 0.075, 0.022); }
  if (m === "sad" && fein && da >= 1) for (const [a, s] of [[-0.5, 0], [-0.4, 0.5]]) { const p = (t * 0.8 + s) % 1; tropfen(c, a - 0.62 - p * 0.12, -0.86 + p * p * 0.5, 0.07, 0.022); } // Leck im Heck
  if (m === "angry") for (const [a, b] of [[-1.24, -0.62], [1.2, -0.5]]) tropfen(c, a, b + Math.sin(t * 5 + a) * 0.05, 0.085, 0.024);
  if (lupf > 0.8) klappe(c, li, lupf);
  // Goldkreole
  c.save(); c.translate(-0.88, 0.3); c.rotate(Math.sin(t * S.v) * 0.12); linie(c, lw * 1.9, INK, c => c.arc(0, 0.16, 0.135, 0, TAU)); linie(c, lw * 0.9, GOLD, c => c.arc(0, 0.16, 0.135, 0, TAU)); c.restore();
  if (o.frozen) { c.globalAlpha = 0.55; circ(c, 0, 0, 1 + lw); c.fillStyle = "#bdf3ff"; c.fill(); c.globalAlpha = 1; }
  c.restore();
}
function gischt(c, P, lw, fill = "#fff") { const f = c => { for (const [x, y, r] of P) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } }; linie(c, lw * 2, INK, f); c.beginPath(); f(c); c.fillStyle = fill; c.fill(); }
function tropfen(c, x, y, s, lw) { form(c, NASS, lw * 2, c => { c.moveTo(x, y - s * 1.7); c.bezierCurveTo(x + s * 0.5, y - s * 0.6, x + s, y - s * 0.3, x + s, y + s * 0.15); c.arc(x, y + s * 0.15, s, 0, Math.PI); c.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.5, y - s * 0.6, x, y - s * 1.7); c.closePath(); }); }
const FX = 0.14, EY = 0.1, ZU = FX - 0.29, FREI = FX + 0.29;
function klappe(c, lw, lupf) {
  if (lupf > 0.8) for (const [w, f] of [[2.3, INK], [1.05, "#5a4a9e"]]) linie(c, lw * w, f, c => { c.moveTo(-0.99, -0.1); c.quadraticCurveTo(-0.42, -0.86, 0.95, -0.42); }); // Band schräg über Stirn und Haar
  c.save(); c.translate(ZU - 0.2 * lupf, EY - 0.53 * lupf); c.rotate(-0.3 * lupf);
  const K = c => { c.moveTo(-0.27, -0.19); c.quadraticCurveTo(0, -0.29, 0.27, -0.19); c.bezierCurveTo(0.29, 0.13, 0.13, 0.28, 0, 0.28); c.bezierCurveTo(-0.13, 0.28, -0.29, 0.13, -0.27, -0.19); c.closePath(); };
  if (lupf > 0.8) linie(c, lw * 1.7, "#fff", K);
  form(c, KLAPPE, lw * 0.7, K); linie(c, 0.05, "#8d83d6", c => { c.moveTo(-0.16, -0.12); c.quadraticCurveTo(-0.02, -0.18, 0.12, -0.14); }); c.restore();
}
function auge(c, lw, x, m, o, dir, es) {
  const E = c => c.ellipse(x, EY, es * 0.86, es, 0, 0, TAU), look = o.look ?? (dir > 0 ? 0 : Math.PI), px = x + Math.cos(look) * dir * es * 0.32, py = EY + Math.sin(look) * es * 0.36 + (m === "sad" ? es * 0.1 : 0), pr = es * (m === "sad" ? 0.58 : 0.5);
  form(c, "#fff", 0, E); circ(c, px, py, pr); c.fillStyle = INK; c.fill();
  circ(c, px - dir * es * 0.17, py - es * 0.2, es * 0.19); c.fillStyle = "#fff"; c.fill(); if (m === "sad") { circ(c, px + dir * es * 0.2, py + es * 0.24, es * 0.12); c.fill(); }
  if (m === "angry") { c.save(); c.beginPath(); E(c); c.clip(); form(c, shade(HAUT.skin, -0.12), lw * 0.9, c => { c.moveTo(x - es * 1.2, EY - es * 1.3); c.lineTo(x + es * 1.2, EY - es * 1.3); c.lineTo(x + es * 1.2, EY - es * 0.75); c.lineTo(x - es * 1.2, EY - es * 0.02); c.closePath(); }); c.restore(); }
  c.beginPath(); E(c); stroke(c, lw * 0.7);
}
function gesicht(c, lw, m, t, o, dir, lupf, fein, S) {
  c.globalAlpha = m === "angry" ? 0.6 : m === "sad" ? 0.2 : 0.4; c.fillStyle = "#ff4f62"; for (const s of [-1, 1]) { circ(c, FX + s * 0.47, 0.4, 0.13); c.fill(); } c.globalAlpha = 1;
  if (o.blink) linie(c, lw * 0.95, INK, c => { c.moveTo(FREI - 0.17, EY); c.lineTo(FREI + 0.17, EY); });
  else if (m === "happy") linie(c, lw * 1.15, INK, c => c.arc(FREI, EY + 0.09, 0.18, Math.PI * 1.08, Math.PI * 1.92));
  else auge(c, lw, FREI, m, o, dir, fein ? (m === "sad" ? 0.25 : 0.24) : 0.29);
  if (lupf > 0.15) { // darunter: ein kerngesundes Auge, sie trägt die Klappe nur zum Angeben
    auge(c, lw, ZU, "", o, dir, 0.25);
  }
  if (lupf <= 0.8) {
    if (m === "sad") { // Tränenbach unter der Klappe
      form(c, NASS, lw * 0.6, c => { c.moveTo(ZU - 0.11, 0.24); c.lineTo(ZU + 0.09, 0.24); c.quadraticCurveTo(ZU + 0.05, 0.5, ZU + 0.1, 0.66); c.quadraticCurveTo(ZU - 0.02, 0.84, ZU - 0.14, 0.66); c.quadraticCurveTo(ZU - 0.07, 0.5, ZU - 0.11, 0.24); c.closePath(); });
      const p = (t * 0.7) % 1; linie(c, 0.04, "#fff", c => { c.moveTo(ZU - 0.03, 0.42 + p * 0.16); c.lineTo(ZU - 0.03, 0.5 + p * 0.16); });
    }
    const h = lupf * 0.6; linie(c, lw * 0.85, INK, c => { c.moveTo(ZU - 0.22, EY - 0.14 - h); c.quadraticCurveTo(-0.66, 0.02 - h * 0.6, -0.95, 0.12 - h * 0.3); c.moveTo(ZU + 0.22, EY - 0.17 - h); c.lineTo(0.42, -0.5); });
    klappe(c, lw, lupf);
  }
  if (m !== "happy") { // Braue über dem freien Auge, mit Luft zur Stirnwelle
    const [a, b, d] = m === "angry" ? [-0.04, -0.23, 0] : m === "sad" ? [-0.29, -0.14, -0.05] : [-0.2, -0.24, -0.05];
    linie(c, lw * (m === "angry" ? 1.9 : 1.5), shade(S.tief, -0.55), c => { c.moveTo(FREI - 0.21, a); c.quadraticCurveTo(FREI, (a + b) / 2 + d, FREI + 0.2, b); });
  }
  mund(c, lw, m, t);
}
function mund(c, lw, m, t) {
  const x = FX + 0.03, zahn = (a, b, w, h, col) => form(c, col, lw * 0.4, c => c.rect(x + a, b, w, h)), feld = (f, fill, innen) => { c.save(); c.beginPath(); f(c); c.fillStyle = fill; c.fill(); c.clip(); innen(); c.restore(); c.beginPath(); f(c); stroke(c, lw * 0.9); };
  if (m === "happy") feld(c => { c.moveTo(x - 0.37, 0.39); c.quadraticCurveTo(x, 0.48, x + 0.37, 0.37); c.bezierCurveTo(x + 0.34, 0.95, x - 0.32, 0.95, x - 0.37, 0.39); c.closePath(); }, MUND, () => {
    form(c, "#ff7d8e", 0, c => c.ellipse(x, 0.83, 0.2, 0.13, 0, 0, TAU)); c.fillStyle = "#fff"; c.fillRect(x - 0.4, 0.3, 0.8, 0.22); zahn(0.12, 0.3, 0.15, 0.22, GOLD); });
  else if (m === "sad") { const z = 0.014 * Math.sin(t * 8); linie(c, lw * 1.1, INK, c => { c.moveTo(x - 0.1, 0.68 + z); c.bezierCurveTo(x, 0.46, x + 0.16, 0.5, x + 0.28, 0.66 - z); }); }
  else if (m === "angry") feld(c => { c.moveTo(x - 0.31, 0.5); c.quadraticCurveTo(x, 0.4, x + 0.33, 0.44); c.quadraticCurveTo(x + 0.39, 0.62, x + 0.3, 0.72); c.quadraticCurveTo(x, 0.66, x - 0.27, 0.76); c.quadraticCurveTo(x - 0.36, 0.64, x - 0.31, 0.5); c.closePath(); }, "#fff", () => {
    c.fillStyle = GOLD; c.fillRect(x + 0.09, 0.38, 0.13, 0.21); linie(c, lw * 0.5, INK, c => { c.moveTo(x - 0.4, 0.61); c.quadraticCurveTo(x, 0.54, x + 0.4, 0.58); for (const a of [-0.18, -0.045, 0.09, 0.22]) { c.moveTo(x + a, 0.36); c.lineTo(x + a, 0.8); } }); });
  else feld(c => { c.moveTo(x - 0.26, 0.52); c.quadraticCurveTo(x + 0.08, 0.6, x + 0.35, 0.4); c.quadraticCurveTo(x + 0.3, 0.74, x + 0.03, 0.72); c.quadraticCurveTo(x - 0.17, 0.68, x - 0.26, 0.52); c.closePath(); }, "#fff", () => zahn(0.09, 0.4, 0.13, 0.4, GOLD));
}

// ---------- Super: Volle Welle ----------
export const GESAMT = 2.06; // Dauer des Ablaufs im Blatt (Flug 1,65 s + Nachspiel)
const T0 = 0.2, T2 = 0.2, HUT_S = 74, MX = -0.5; // MX: Mast rückt im Super nach hinten, der Ball liegt frei im Bug
function plan(x0, F) { const s = F.dir || 1, gl = s > 0 ? F.W - F.GOAL_W : F.GOAL_W, kipp = gl - s * 150, D = Math.max(0, (kipp - x0) * s), v = cl(D / 1.25, 420, 800), hMax = Math.min(185, F.G - F.latte - 40); return { s, gl, kipp, D, v, T1: D / v, hMax }; }
/** Flugdauer in s ab Startpunkt x0 */
export const dauer = (x0, F) => T0 + plan(x0, F).T1 + T2;
/** Bahn des Balls: T Sekunden seit dem Schuss, x0/y0 Ball beim Schuss. phase 0 anschwellen, 1 surfen, 2 brechen, 3 vorbei */
export function bahn(T, x0, y0, F) {
  const P = plan(x0, F), auf = F.G - 89;
  if (T < T0) return { x: x0, y: mix(y0, auf, sm(T / T0)), phase: 0 };
  const w = Math.min(1, P.D / 500), hoch = s => F.G - 34 - (55 + (P.hMax - 55) * w * s ** 1.5);
  if (T < T0 + P.T1) { const s = (T - T0) / P.T1; return { x: x0 + (P.kipp - x0) * s, y: hoch(s), phase: 1 }; }
  const q = (T - T0 - P.T1) / T2, xa = P.D ? P.kipp : x0, ya = P.D ? hoch(1) : auf;
  return { x: mix(xa, P.gl + P.s * 52, cl(q)), y: mix(ya, F.G - 100, cl(q)), phase: q < 1 ? 2 : 3 };
}
export function kreuz(c, x, y, s = 1) { // Schatzkarten-Kreuz, liegt auf dem Rasen: hier bricht die Welle
  c.save(); c.translate(x, y); c.scale(s, s * 0.5); c.lineCap = "round"; for (const [w, f] of [[36, INK], [28, CREME], [17, ROT]]) linie(c, w, f, c => { c.moveTo(-40, -36); c.lineTo(40, 36); c.moveTo(40, -36); c.lineTo(-40, 36); }); c.restore();
}
/** Welle nach +x, Kamm bei (x, G-h), beginnt frühestens bei links; platt 0..1 = fällt in sich zusammen */
export function welle(c, x, G, h0, t, platt = 0, links = -1e4) {
  const h = h0 * (1 - 0.88 * sm(platt)), b = h0 * (1 + 0.35 * platt), L = Math.min(110 + b * 1.25, x - links), S = SEE[""], lw = 6; if (h < 5) return;
  const f = sm(platt * 1.6), H = (a, d, a1, d1) => [x + b * mix(a, a1, f), G - h * mix(d, d1, f)]; // beim Zerfallen wird die Lippe zum runden Rücken
  const O = c => { c.moveTo(x - L, G - 7); c.bezierCurveTo(x - L * 0.55, G - 7, x - b * 0.6 - 24, G - h * 0.97, x, G - h); c.bezierCurveTo(x + b * 0.46, G - h, x + b * 0.8, G - h * 0.78, ...H(0.7, 0.44, 0.78, 0.4)); c.bezierCurveTo(...H(0.6, 0.68, 0.79, 0.38), ...H(0.3, 0.72, 0.8, 0.34), ...H(0.26, 0.4, 0.81, 0.3)); c.bezierCurveTo(...H(0.25, 0.14, 0.83, 0.2), ...H(0.44, 0, 0.85, 0.1), x + b * 0.86, G + 3); };
  const W = c => { O(c); c.lineTo(x + b * 0.8, G + 14); c.lineTo(x - L + 34, G + 14); c.quadraticCurveTo(x - L + 4, G + 12, x - L, G - 7); c.closePath(); };
  const sanft = (r, g, b) => { const q = c.createLinearGradient(x - L, 0, x - L * 0.68, 0); q.addColorStop(0, `rgba(${r},${g},${b},0)`); q.addColorStop(1, `rgb(${r},${g},${b})`); return q; }; // Rücken läuft weich in den Wasserstreifen aus
  c.save(); c.lineJoin = c.lineCap = "round"; linie(c, lw * 2.8, sanft(255, 255, 255), O);
  c.save(); c.beginPath(); W(c); c.fillStyle = wasser(c, S, G - h, G); c.fill(); c.clip();
  for (const [q, a] of [[0.78, 0.6], [0.54, 0.45], [0.32, 0.35]]) linie(c, 4 + h * 0.03, `rgba(255,255,255,${a})`, c => { c.moveTo(x - L * q, G); c.bezierCurveTo(x - L * q * 0.5, G - h * 0.05, x - b * 0.5 * q, G - h * 0.9 * q, x + b * 0.14 * q, G - h * 0.9 * q); });
  form(c, "#fff", lw * 0.5, c => { // Schaumkrone in Bögen
    const P = [[-0.62, 0.74], [-0.4, 0.8], [-0.18, 0.85], [0.06, 0.83], [0.28, 0.8], [0.46, 0.66], [0.55, 0.46], [0.9, 0.34]]; c.moveTo(x - b * 0.8, G - h * 1.2); c.lineTo(x + b * P[0][0], G - h * P[0][1]);
    for (let i = 1; i < P.length; i++) { const [a, d] = P[i - 1], [e, f] = P[i], w = Math.sin(t * 6 + i * 2) * 0.015; c.quadraticCurveTo(x + b * ((a + e) / 2 - 0.04), G - h * ((d + f) / 2 - 0.14 + w), x + b * e, G - h * f); } c.lineTo(x + b, G - h * 1.2); c.closePath(); });
  c.restore(); linie(c, lw, sanft(10, 18, 48), O);
  gischt(c, [0, 1, 2, 3, 4, 5].map(i => [x + b * mix(0.42, 0.7, f) + i * (9 + b * 0.075), G - 2 - Math.abs(Math.sin(t * 6 + i * 1.9)) * (11 - i * 1.6), 15 + b * 0.03 - i * 1.9]), 4);
  c.restore();
}
/** Nasse Spur mit Schaumkante auf dem Rasen von xa bis xb (in Laufrichtung +x), Enden rund, a = Deckkraft */
export function nass(c, xa, xb, G, t, a = 1) {
  if (xb - xa < 50 || a <= 0) return; const n = Math.max(3, Math.round((xb - xa) / 46)), d = (xb - xa) / n, H = i => 5 + 9 * Math.min(1, Math.min(i * d, (n - i) * d + 60) / 400);
  const O = c => { for (let i = 0; i <= n; i++) { const x = xa + i * d, y = G + 1 - H(i) * 0.6; if (!i) c.moveTo(x, y); else c.quadraticCurveTo(x - d / 2, y - H(i) - Math.sin(t * 5 + i) * 2, x, y); }
    const y1 = G + 12 + H(n) * 0.7; c.bezierCurveTo(xb + 22, G - 4, xb + 22, y1 + 2, xb, y1);
    for (let i = n - 1; i >= 0; i--) { const x = xa + i * d, y = G + 12 + H(i) * 0.7; c.quadraticCurveTo(x + d / 2, y + 7, x, y); } c.bezierCurveTo(xa - 22, G + 17, xa - 22, G - 4, xa, G + 1 - H(0) * 0.6); c.closePath(); };
  c.save(); c.globalAlpha = a; c.lineJoin = c.lineCap = "round"; linie(c, 9, INK, O); c.beginPath(); O(c); const g = c.createLinearGradient(0, G - 12, 0, G + 14); g.addColorStop(0, "#1f97da"); g.addColorStop(1, SEE[""].tief); c.fillStyle = g; c.fill(); linie(c, 5, "#fff", O);
  linie(c, 4, "rgba(255,255,255,.5)", c => { for (let i = 1; i < n; i += 2) { c.moveTo(xa + i * d, G + 8); c.lineTo(xa + i * d + 24, G + 8); } }); c.restore();
}
/** Schaumwalze an der Bruchstelle, R = Größe */
function walze(c, X, G, R, t) {
  if (R < 8) return; const w = i => Math.sin(t * 9 + i * 1.7) * 0.05, g = c.createLinearGradient(0, G - R * 1.1, 0, G + R * 0.2); g.addColorStop(0, "#fff"); g.addColorStop(0.45, "#fff"); g.addColorStop(1, "#86d8fa");
  gischt(c, [[-1.75, -0.2, 0.3], [-1.3, -0.5, 0.44], [-0.72, -0.86, 0.52], [-0.02, -1.08, 0.58], [0.66, -0.82, 0.54], [1.12, -0.44, 0.44], [1.5, -0.14, 0.3], [-0.6, -0.3, 0.6], [0.4, -0.35, 0.6]].map(([a, b, q], i) => [X + a * R, G + (b + w(i)) * R, q * R]), 5, g);
  linie(c, R * 0.1, "#4bbcf2", c => { for (const [a, b, q] of [[-0.72, -0.72, 0.36], [0.02, -0.9, 0.42], [0.72, -0.62, 0.36], [-1.2, -0.3, 0.26], [0.0, -0.3, 0.36]]) { c.moveTo(X + a * R + Math.cos(0.4) * q * R, G + b * R + Math.sin(0.4) * q * R); c.arc(X + a * R, G + b * R, q * R, 0.4, 2.5); } });
}
/** Alles, was der Super außer Köpfen und Ball zeichnet. Ball danach zeichnen, er bleibt ganz sichtbar. teil: 1 nur Wasser (hinter die Köpfe), 2 nur Schiff und Tropfen (davor), 3 beides. Nach dem Ball noch einmal mit teil 4: die Bordwand, damit er IM Schiff liegt. */
export function spur(c, T, x0, y0, F, teil = 3) {
  c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); x0 = F.W - x0; F = { ...F, dir: 1 }; }
  const { G } = F, P = plan(x0, F), B = bahn(T, x0, y0, F), t = T, ende = T0 + P.T1 + T2, q = ph(T, ende - T2, ende), nach = T - ende;
  c.lineJoin = c.lineCap = "round";
  if (teil & 1) nass(c, x0 - 150, B.phase < 2 ? B.x + 20 + (G - 34 - B.y) : P.gl - 14, G, t, B.phase === 0 ? sm(T / T0) : 1 - ph(nach, 0.25, 1.1));
  if (teil & 1 && q < 0.8 && P.D > 0) kreuz(c, P.kipp, G + 24, Math.min(1, T / 0.1) * (1 + 0.06 * Math.sin(T * 9)) * (1 - q));
  if (B.phase < 3) {
    const p0 = sm(T / T0), h = (G - 34 - (B.phase === 2 ? bahn(ende - T2 - 1e-4, x0, y0, F).y : B.phase === 0 ? G - 89 : B.y)) * (0.8 + 0.2 * p0) * sm(T / 0.05), wx = B.x + 14 - Math.min(1, T / 0.6) * 28 - q * 60;
    if (teil & 1) {
      if (T < 0.55) schwall(c, x0 - 92, G - 116, wx + 6, G - h * 0.8, sm(T / 0.07), ph(T, 0.2, 0.5));
      welle(c, wx, G, h, t, q * 0.45, x0 - 110);
      if (q > 0) { walze(c, wx + 6, G, 74 * sm(q * 2 - 0.4), t); if (q > 0.2) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 8), d = 70 + 130 * q * (0.7 + jit(i) * 0.6); tropfen(c, wx + Math.cos(a) * d, G - 70 + Math.sin(a) * d + 40 * q * q, 11 * (1 - (i % 3) * 0.2) * sm(q * 3), 2.2); } }
    }
    const boot = [B.x - 38 - q * 54, G - h + 18 + q * h * 0.1, HUT_S * (1 - q * 0.3), 1, -0.1 + Math.sin(t * 7) * 0.05 + q * 0.45, 1, t, 1.06, 1, 0.075, MX];
    if (teil & 4 && B.phase === 1) schiff(c, ...boot, true);
    if (teil & 2) {
    if (B.phase === 0) { const a = [x0 - 92, G - 54 - 37], b = [B.x - 38, G - 37]; schiff(c, mix(a[0], b[0], p0), mix(a[1], b[1], p0) - Math.sin(p0 * Math.PI) * 60, mix(54, HUT_S, p0), 1, -0.3 * Math.sin(p0 * Math.PI) - 0.1 * p0, 1, t, mix(1, 1.06, p0), 1, 0.075, MX * p0); }
    else if (q < 1) schiff(c, ...boot);
    if (B.phase === 1 && T > 0.45) { const p = (T * 1.15) % 1, X = wx - h * 0.8 - 175; fisch(c, X + p * 100, G - h * 0.35 - Math.sin(p * Math.PI) * 90, 17, -0.9 + p * 1.8, t); } // blinder Passagier
    if (B.phase > 0) for (let i = 0; i < 5; i++) { const p = (T * 1.6 + i / 5) % 1; tropfen(c, wx + h * (0.55 + 0.35 * p) + i * 5, G - h * (0.9 - i * 0.05) - Math.sin(p * Math.PI) * 22 + p * 16, 6.5 * (1 - p * 0.4), 1.6); }
    }
  } else if (teil & 1) torVoll(c, P.gl, nach, t, F);
  c.restore();
}
function schwall(c, x0, y0, x1, y1, a, weg) { // das Meer schwappt im Bogen aus ihren Haaren auf den Rasen; reißt von oben her ab
  const n = 9, B = q => [mix(x0, x1, q), mix(y0, y1, q * q) - Math.sin(q * Math.PI) * 26], P = c => { for (let i = 0; i <= n; i++) { const [x, y] = B(mix(weg, a, i / n)); if (i) c.lineTo(x, y); else c.moveTo(x, y); } }; if (a - weg < 0.05) return;
  linie(c, 46, "#fff", P); linie(c, 36, INK, P); linie(c, 25, "#35aeea", P); c.save(); c.translate(3, -7); linie(c, 6, "#fff", P); c.restore();
}
/** Tor voll Wasser: ab Torlinie gl nach +x, s Sekunden nach dem Treffer. Fisch springt heraus, Fahne auf der Latte */
export function torVoll(c, gl, s, t, F) {
  const { G, GOAL_W, latte } = F, auf = sm(s / 0.18), ab = ph(s, 1.0, 1.5), H = (G - latte) * 0.44 * auf * (1 - ab), y = G - H, x1 = gl + GOAL_W - 6; if (H < 2) return;
  const K = c => { for (let i = 0; i <= 5; i++) { const x = gl + 2 + (x1 - gl - 2) * i / 5, d = (x1 - gl - 2) / 5; if (!i) c.moveTo(x, y); else c.quadraticCurveTo(x - d / 2, y - 13 + Math.sin(t * 6 + i * 2) * 4, x, y); } };
  // Schwall nach oben
  const p = cl(s / 0.6); if (p < 1) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.12 + 0.76 * i / 8), d = 34 + 135 * Math.sqrt(p) * (0.8 + jit(i) * 0.4); tropfen(c, gl + 40 + Math.cos(a) * d, G - 60 + Math.sin(a) * d + 110 * p * p, (12 - (i % 3) * 2.5) * (1 - p * 0.5), 2.2); }
  const f = cl((s + 0.02) / 0.75); if (f < 1) fisch(c, gl + 50 - 210 * f, y + 26 - Math.sin(f * Math.PI) * 165, 21, Math.PI + 1.1 - f * 2.3, t, true);
  // Wasser als Körper im Tor: Oberfläche nach hinten versetzt wie der Torrahmen, vorn schwappt es über die Linie
  walze(c, gl - 46, G, 74 * (1 - ph(s, 0, 0.3)), t);
  const bx = -20, by = -44, lx = gl - 58 * auf * (1 - ab), W = c => { K(c); c.lineTo(x1, G); c.lineTo(lx, G + 8); c.bezierCurveTo(gl - 26, G - 6, gl - 16, y + H * 0.3, gl + 2, y); c.closePath(); };
  const O = c => { c.moveTo(gl + 2, y); c.quadraticCurveTo(gl - 12, y - 16, gl + bx + 4, y + by); for (let i = 1; i <= 3; i++) { const x = gl + bx + 4 + (x1 - gl - 8) * i / 3; c.quadraticCurveTo(x - 16, y + by - 9 + Math.sin(t * 6 + i) * 3, x, y + by); } c.lineTo(x1, y); };
  c.globalAlpha = 0.9; form(c, "#7fdcfb", 0, O); c.globalAlpha = 1; linie(c, 8, INK, O); linie(c, 4.5, "#fff", O); c.globalAlpha = 0.9; form(c, wasser(c, SEE[""], y, G), 0, W); c.globalAlpha = 1;
  const V = c => { K(c); c.moveTo(gl + 2, y); c.bezierCurveTo(gl - 16, y + H * 0.3, gl - 26, G - 6, lx, G + 8); }; linie(c, 11, INK, V); linie(c, 6.5, "#fff", V);
  gischt(c, [[-62, 6, 9], [-46, 2, 13], [-26, 5, 14], [-8, 8, 12], [8, 10, 9]].map(([a, b, q], i) => [gl + a, G + b + Math.sin(t * 7 + i * 2) * 2, q * auf * (1 - ab)]), 4);
  for (const [a, b, r] of [[24, 0.5, 5], [44, 0.75, 7], [84, 0.45, 4]]) linie(c, 2.5, "rgba(255,255,255,.85)", c => c.arc(gl + a, y + H * b - (s * 20) % 12, r, 0, TAU));
  const h = sm((s - 0.08) / 0.2) * (1 - ab); if (h > 0) { // Fahne mit dem Kreuz
    c.save(); c.translate(gl + 34, latte + 4); c.scale(1, h); const w = Math.sin(t * 7) * 3, FL = c => { c.moveTo(0, -62); c.quadraticCurveTo(22, -70 + w, 46, -60 - w); c.lineTo(46, -29 - w); c.quadraticCurveTo(22, -37 + w, 0, -29); c.closePath(); };
    linie(c, 12, "#fff", c => { c.moveTo(0, 0); c.lineTo(0, -66); FL(c); }); linie(c, 6, INK, c => { c.moveTo(0, 0); c.lineTo(0, -66); }); form(c, ROT, 4, FL); linie(c, 6, CREME, c => { c.moveTo(16, -54); c.lineTo(31, -39); c.moveTo(31, -54); c.lineTo(16, -39); }); c.restore();
  }
}
/** Abwehr: Welle fällt am Berührpunkt in sich zusammen. p 0..1 (etwa 0,45 s), x/y Ball beim Berühren */
export function zerfall(c, p, x, y, F) {
  if (p >= 1) return; c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); x = F.W - x; }
  const h = F.G - 34 - y, t = p * 0.45; c.lineJoin = c.lineCap = "round"; if (p < 0.92) welle(c, x - 14 + p * 20, F.G, h, t, p);
  if (p < 0.6) { c.save(); c.beginPath(); c.rect(x - 400, 0, 800, F.G); c.clip(); schiff(c, x - 50, F.G - h * (1 - p * 1.4) + p * 60, HUT_S * (1 - p * 0.4), 1, -p * 0.8, 0.6, t, 1.35); c.restore(); }
  for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.08 + 0.84 * i / 9), d = 20 + 130 * Math.sqrt(p) * (0.7 + jit(i) * 0.5); tropfen(c, x + Math.cos(a) * d, y + 20 + Math.sin(a) * d * 0.8 + 150 * p * p, 11 * (1 - p * 0.75), 2.2); } c.restore();
}
function fisch(c, x, y, s, w, t = 0, kipp = false) {
  c.save(); c.translate(x, y); c.rotate(w); if (kipp) c.scale(1, -1); c.lineJoin = c.lineCap = "round"; const f = Math.sin(t * 14) * 0.22, R = c => { c.moveTo(-s * 0.72, 0); c.lineTo(-s * 1.5, -s * (0.6 + f)); c.quadraticCurveTo(-s * 1.2, 0, -s * 1.5, s * (0.6 - f)); c.closePath(); }, K = c => c.ellipse(0, 0, s, s * 0.64, 0, 0, TAU);
  linie(c, s * 0.42, "#fff", c => { R(c); c.moveTo(s, 0); K(c); }); form(c, "#f0702a", s * 0.17, R); form(c, "#f0702a", s * 0.15, c => { c.moveTo(-s * 0.4, -s * 0.5); c.quadraticCurveTo(-s * 0.1, -s * 1.05, s * 0.3, -s * 0.55); c.closePath(); }); form(c, FISCH, s * 0.17, K);
  linie(c, s * 0.17, "#fff", c => { c.moveTo(-s * 0.3, -s * 0.42); c.quadraticCurveTo(-s * 0.08, 0, -s * 0.3, s * 0.42); });
  circ(c, s * 0.42, -s * 0.14, s * 0.26); c.fillStyle = "#fff"; c.fill(); stroke(c, s * 0.1); circ(c, s * 0.48, -s * 0.12, s * 0.12); c.fillStyle = INK; c.fill(); linie(c, s * 0.1, INK, c => c.arc(s * 0.82, s * 0.2, s * 0.09, 2.2, 5)); c.restore();
}
/** Preis: 1,2 s Fisch auf dem Kopf und Wasser in den Schuhen. Über jeden Kopf bei x,y zeichnen. t in s, k 0..1 über den Preis */
export function preis(c, x, y, r, t, k) {
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
  const an = sm(k / 0.1), weg = ph(k, 0.86, 1), zap = Math.sin(t * 15), nr = 1 - sm(ph(k, 0.75, 1)); // 15 rad/s = 2,4-mal je Sekunde
  if (an * nr > 0.02) { // Wasserkappe: läuft von oben am Kopf herunter
    const l = an * nr, T = [0.2, 0.42, 0.14, 0.34, 0.18], K = c => { c.moveTo(-0.92, -0.42); c.bezierCurveTo(-0.8, -0.9, -0.42, -1.1, 0, -1.1); c.bezierCurveTo(0.42, -1.1, 0.8, -0.9, 0.92, -0.42);
      for (let i = 0; i < 5; i++) { const a = 0.92 - i * 0.368, y0 = -0.62 - Math.sin((i + 0.5) / 5 * Math.PI) * 0.1, y1 = y0 + 0.12 + T[i] * l + 0.03 * Math.sin(t * 5 + i * 2); c.bezierCurveTo(a, y1 + 0.12, a - 0.2, y1 + 0.12, a - 0.22, y1 - 0.05); c.quadraticCurveTo(a - 0.29, y0 - 0.04, a - 0.368, i === 4 ? -0.42 : y0); } c.closePath(); };
    c.globalAlpha = l * 0.92; form(c, "#63cbfb", 0.065, K); linie(c, 0.07, "#fff", c => { c.moveTo(-0.68, -0.72); c.quadraticCurveTo(-0.48, -0.94, -0.2, -0.99); }); c.globalAlpha = 1;
  }
  for (let i = 0; i < 4; i++) { const p = (t * 1.5 + i * 0.27) % 1, s = i % 2 ? 1 : -1; if (k < 0.92) tropfen(c, s * (0.98 + i * 0.04 + p * 0.1), -0.3 + p * p * 1.2, 0.095 * (1 - p * 0.3), 0.02); }
  for (let i = 0; i < 4; i++) { const p = (t * 2 + i * 0.25) % 1, s = i % 2 ? 1 : -1; if (k < 0.92) tropfen(c, s * (0.34 + p * 0.5 + (i >> 1) * 0.12), 1.16 - Math.sin(p * Math.PI) * 0.22, 0.085 * (1 - p * 0.4), 0.02); } // Schuhe quatschen
  const fall = (1 - an) * -0.5, hop = Math.abs(zap) * 0.1; // zum Schluss springt er herunter
  c.globalAlpha = 1 - weg * weg; fisch(c, 0.06 + weg * 1.0, -1.2 + fall - hop - Math.sin(weg * Math.PI) * 0.25 + weg * weg * 1.1, 0.43, zap * 0.24 + weg * 1.8, t); c.restore();
}
function gegner(c, x, y, r, n) { // schlichter grauer Kopf, schaut nach links; n: "" | oben | nass | weg
  c.save(); c.lineCap = c.lineJoin = "round"; circ(c, x, y, r * 1.12); c.fillStyle = "#fff"; c.fill(); form(c, "#b7bfd0", r * 0.085, c => c.arc(x, y, r - 2, 0, TAU)); const d = n === "weg" ? 1 : -1, f = x + d * r * 0.14;
  for (const s of [-1, 1]) { form(c, "#fff", 3.2, c => c.ellipse(f + s * r * 0.27, y - 2, r * 0.2, r * (n === "oben" ? 0.28 : 0.23), 0, 0, TAU)); circ(c, f + s * r * 0.27 + d * 4, y - 2 + (n === "oben" ? -7 : 0), 5.5); c.fillStyle = INK; c.fill(); }
  if (n) form(c, INK, 0, c => c.ellipse(f, y + r * 0.46, 7, n === "oben" ? 10 : 6, 0, 0, TAU)); else linie(c, 4.5, INK, c => { c.moveTo(f - 9, y + 25); c.lineTo(f + 9, y + 25); }); c.restore();
}
function torfront(c, F) { // nur fürs Blatt: vorderes Netz und Pfosten liegen im Spiel ohnehin vor dem Wasser
  const { G, GOAL_W, latte } = F, gl = F.W - GOAL_W, xb = F.W - 8; c.save(); c.lineCap = "round";
  c.save(); c.beginPath(); c.rect(gl, latte, xb - gl, G - latte); c.clip(); linie(c, 1.2, "rgba(255,255,255,.3)", c => { for (let i = -14; i < 9; i++) { c.moveTo(gl + i * 16, latte); c.lineTo(gl + i * 16 + 226, G); c.moveTo(xb - i * 16, latte); c.lineTo(xb - i * 16 - 226, G); } }); c.restore();
  for (const [x, a, X, b, w] of [[xb, latte, xb, G, 5], [gl, latte, gl, G, 10]]) for (const [q, f] of [[w + 3, INK], [w, "#b9bccb"], [w * 0.4, "#eef0f7"]]) linie(c, q, f, c => { c.moveTo(x, a + 6); c.lineTo(X, b); }); c.restore();
}
function superBild(c, k, F) {
  const { W, G } = F, T = k * GESAMT, sp = F.dir < 0, x0 = 506, y0 = 600, R = { ...F, dir: 1 };
  c.save(); if (sp) { c.translate(W, 0); c.scale(-1, 1); }
  const B = bahn(T, x0, y0, R), ende = dauer(x0, R), nach = T - ende;
  const ich = () => kopf(c, 410, G - 54 - (nach > 0 ? Math.abs(Math.sin(nach * 7)) * 40 : 0), 54, { dir: 1, look: 0, mood: T < 0.35 ? "angry" : nach > 0 ? "happy" : "", t: 1 + T, schiff: nach > 0 ? cl(nach / 0.4) : 0 });
  spur(c, T, x0, y0, R, 1); ich(); spur(c, T, x0, y0, R, 2);
  gegner(c, 1350, G - 54, 54, B.x < 760 ? "" : B.x < 1330 ? "oben" : "weg");
  if (B.x > 1300) for (let i = 0; i < 4; i++) { const p = (T * 1.8 + i * 0.27) % 1; tropfen(c, 1300 + i * 33, G - 96 + p * 90, 6, 1.6); }
  if (B.phase === 3) drawBall(c, "klassik", B.x + 4 + Math.sin(nach * 6) * 6, mix(B.y, G - (G - F.latte) * 0.44 - 10, sm(nach / 0.18)) + Math.sin(nach * 9) * 4, 24, B.x / 60); else drawBall(c, "klassik", B.x, B.y, 24, (B.x - x0) / 60);
  spur(c, T, x0, y0, R, 4); if (B.phase === 3) torfront(c, R);
  c.restore();
}

// ---------- Jubel ----------
function wasserband(c, b, y, h, t, S, lw) { // Wasserstreifen mit Schaumkante, Mitte 0
  const n = 6, d = 2 * b / n, K = c => { for (let i = 0; i <= n; i++) { const x = -b + i * d; if (!i) c.moveTo(x, y); else c.quadraticCurveTo(x - d / 2, y - lw * 3.4 + Math.sin(t * 5 + i * 2) * lw, x, y); } };
  form(c, wasser(c, S, y, y + h), 0, c => { K(c); c.lineTo(b, y + h); c.lineTo(-b, y + h); c.closePath(); }); linie(c, lw * 2.6, INK, K); linie(c, lw * 1.5, "#fff", K);
}
function muenze(c, x, y, r, w) { const b = Math.max(0.3, Math.abs(Math.cos(w))); form(c, GOLD, r * 0.32, c => c.ellipse(x, y, r * b, r, 0, 0, TAU)); if (b > 0.6) linie(c, r * 0.2, "#d98a00", c => c.ellipse(x, y, r * b * 0.5, r * 0.5, 0, 0, TAU)); }
/** Tor: Das Schiff legt ab und umsegelt einmal ihren Kopf (hinten klein, vorn groß) */
function torreaktion(c, r, k, dir = 1) {
  c.save(); c.scale(dir, 1); c.lineJoin = c.lineCap = "round"; const t = k * 2.4, p = ph(k, 0.06, 0.84), a = -Math.PI / 2 + sm(p) * TAU, unter = p > 0 && p < 1, hop = Math.abs(Math.sin(k * Math.PI * 3)) * r * 0.14;
  const pos = q => [Math.cos(q) * r * 1.06, mix(-r * 1.45, r * 0.98, ((Math.sin(q) + 1) / 2) ** 1.7)], [sx, sy] = pos(a), vorn = Math.sin(a) > -0.3, gr = r * mix(0.56, 0.66, (Math.sin(a) + 1) / 2), dreh = -Math.sin(a) * 3, sd = (dreh < 0 ? -1 : 1) * Math.max(0.6, Math.min(1, Math.abs(dreh))); // hinten so hoch, dass Rumpf und Segel über dem Haar stehen
  const kiel = teil => { let S = [], l = null; for (let i = 0; i < 22; i++) { const q = a - i * 0.07; if (q < -Math.PI / 2 || (Math.sin(q) > -0.3) !== teil) { l = null; continue; } const n = pos(q); if (l) S.push([l, n, 1 - i / 22]); l = n; } for (const [w, f] of [[0.34, INK], [0.24, "#fff"], [0.12, "#45b0f5"]]) for (const [u, v, g] of S) linie(c, r * w * g, f, c => { c.moveTo(u[0], u[1] + r * 0.06); c.lineTo(v[0], v[1] + r * 0.06); }); };
  const boot = () => { kiel(vorn); schiff(c, sx, sy, gr, sd, Math.sin(t * 9) * 0.07, 1, t); };
  if (unter && vorn) kiel(false); if (unter && !vorn) boot();
  kopf(c, 0, -hop, r, { dir: 1, look: a, mood: "happy", t, schiff: p <= 0 ? 1 : p < 1 ? 0 : ph(k, 0.84, 0.98) });
  if (unter && vorn) boot(); c.restore();
}
/** Meister: Der Hut fliegt vom Kopf, landet im Wasser, wird zum großen Schiff. Sie springt an Bord, das Segel fällt, Gold regnet */
function meister(c, r, k, dir = 1) {
  c.save(); c.scale(dir, 1); c.lineJoin = c.lineCap = "round"; const t = k * 3, S = SEE.happy, flug = ph(k, 0.05, 0.32), hoch = ph(k, 0.32, 0.55), hiss = sm(ph(k, 0.52, 0.72)), see = r * 1.6, wo = Math.sin(t * 4) * r * 0.05;
  const gr = r * mix(1, 1.62, sm(flug)), sx = 0, sy = mix(-r * 0.68, see + r * 0.04, flug * flug) - Math.sin(flug * Math.PI) * r * 1.15 + (flug >= 1 ? wo : 0), nei = Math.sin(flug * Math.PI) * -0.5 + (flug >= 1 ? Math.sin(t * 3) * 0.04 : 0), lw = mix(0.085, 0.055, flug), gz = sm(ph(k, 0.31, 0.42)), M = { b: mix(0.5, 0.78, gz), o: mix(-0.92, -2.72, gz), h: mix(0.6, 0.1, sm(flug * 1.4)) + hiss * 1.2, x: -0.5 * sm(ph(k, 0.29, 0.36)) };
  if (hiss > 0) { c.save(); c.globalAlpha = 0.28 * hiss; c.fillStyle = "#ffe27a"; c.translate(0, -r * 0.6); c.rotate(k * 0.7); for (let i = 0; i < 9; i++) { c.rotate(TAU / 9); c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.45, -r * 4.4); c.lineTo(r * 0.45, -r * 4.4); c.fill(); } c.restore(); }
  const anBord = f => { c.save(); c.translate(sx, sy); c.scale(gr, gr); c.rotate(nei); f(); c.restore(); };
  const ich = () => kopf(c, r * 0.5 * hoch, mix(r * 0.62, r * 0.32, hoch) - Math.sin(hoch * Math.PI) * r * 1.3 + (hoch >= 1 ? wo - Math.abs(Math.sin(t * 5)) * r * 0.12 : 0), r, { dir: 1, look: flug < 1 ? -1.3 : -0.2, mood: k < 0.32 ? "" : "happy", t: t + 0.2, schiff: k < 0.05 ? 1 : 0 });
  const segel = () => anBord(() => { takelage(c, lw, M, 0.8, t, lw * 2.8); takelage(c, lw, M, 0.8, t, 0, nei); }), bord = () => anBord(() => { rumpf(c, lw, lw * 2.8); rumpf(c, lw, 0, true, t); });
  const regen = v => { if (hiss > 0) for (let i = v; i < 18; i += 2) { const q = (jit(i) + k * 1.6) % 1, a = (i % 4 < 2 ? 1 : -1) * r * (1.15 + jit(i + 20) * 1.05); if (q < ph(k, 0.55, 0.78) * 1.05) muenze(c, a, -r * 3.4 + q * r * 4.9, r * (0.13 + jit(i + 7) * 0.09), t * 4 + i); } };
  regen(0); if (flug < 1) { ich(); if (k >= 0.05) { segel(); bord(); } } else { segel(); if (hoch > 0.45) { ich(); bord(); } else { bord(); ich(); } }
  const da = sm(ph(k, 0.04, 0.17)); if (da > 0) wasserband(c, r * 2.5, see + (1 - da) * r * 1.1, r * 1.3, t, S, r * 0.055);
  const pl = ph(k, 0.3, 0.5); if (pl > 0 && pl < 1) for (let i = 0; i < 8; i++) { const a = -Math.PI * (i < 4 ? 0.08 + i * 0.07 : 0.92 - (i - 4) * 0.07); tropfen(c, Math.cos(a) * r * (1.7 + pl * 0.6), see + Math.sin(a) * r * 1.7 * Math.sin(pl * Math.PI), r * 0.1, r * 0.03); }
  regen(1); c.restore();
}

export default {
  id: "piratin", name: "Käpt'n Welle", superName: "Volle Welle",
  idee: "Ihre Haare sind das Meer, und ihr Piratenhut ist das Schiff darauf. Beim Super schwappt das Meer aufs Feld, und das Schiff trägt den Ball auf dem Wellenkamm.",
  regel: "Der Ball reitet auf einer wachsenden Welle: 0,2 s Anschwellen, dann Tempo Abstand / 1,25 s (420 bis 800). Der Kamm wächst von 55 auf 185. Am roten Kreuz, 150 vor der Torlinie, bricht die Welle und spült den Ball in 0,2 s flach ins Tor.",
  abwehr: "Ball berühren, jederzeit: früh reicht der stehende Kopf, spät muss man springen, die Welle selbst ist nur Bild. Preis: 1,2 s Fisch auf dem Kopf und Wasser in den Schuhen, 35 % langsamer.",
  kopf, super: superBild, torreaktion, meister, preis,
};
