// Nachtfaltergarten: Tintenblau, Mintgrün, Aprikosenlicht. Alles mit Flügeln will zum Licht, und der Ball will auch.
import * as K from "../kit.js";
import { shoeGeo } from "/js/core/physics.js";
const { FT, G, W, M, INK, welt, TAU, at, at3, box, clamp, ell, eo, back, glow, inside, layer, blit, lin, linX, mix, poly, rng, shade, shape, smooth, streu, strich, rohr, aus, feld, drawHead, drawBall } = K;
const MINT = "#8fe8c2", MINT_H = "#d6fbe8", MINT_D = "#46ab93", CREME = "#fff1d8", CREME_D = "#e9c9a6", APR = "#ffae5e", APR_H = "#ffe3a6", GOLD = "#ffcf4a", TINTE = "#263d8f", TINTE_H = "#4a6bd0", TINTE_D = "#16245c", BLATT = "#23687a", BLATT_D = "#17415f";
const LICHT = "255,190,110";

// ---------- Gemeinsame Bausteine ----------
/** Bogenkante: Pelz, Blütenrand */
const pelz = (x, y, r0, r1, n, rot = 0, von = 0, bis = TAU) => c => { for (let k = 0; k <= n; k++) { const a = rot + von + (bis - von) * k / n, b = a - (bis - von) / n / 2; if (k) c.quadraticCurveTo(x + Math.cos(b) * r1, y + Math.sin(b) * r1, x + Math.cos(a) * r0, y + Math.sin(a) * r0); else c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); } };
/** Goldener Federfühler vom Ursprung nach oben, Länge 1 */
function feder(c, lw, weiss) {
  c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.06);
  for (const [y, b] of [[-0.24, 0.13], [-0.45, 0.2], [-0.66, 0.2], [-0.87, 0.13]]) { c.moveTo(-b, y - b * 0.75); c.lineTo(0, y); c.lineTo(b, y - b * 0.75); }
  if (weiss) { strich(c, 0.1 + lw * 4.2, "#fff"); return; }
  strich(c, 0.1 + lw * 1.7, INK); strich(c, 0.105, GOLD);
}
/** Flügelpaarhälfte nach rechts, Einheiten = Kopfradius. boese: Augenfleck schaut streng */
function fluegel(c, lw, weiss, boese) {
  const unten = q => { q.moveTo(0.55, 0.05); q.bezierCurveTo(1.0, -0.1, 1.66, 0.0, 1.66, 0.4); q.bezierCurveTo(1.66, 0.66, 1.5, 0.78, 1.62, 1.04); q.bezierCurveTo(1.34, 0.86, 0.98, 0.86, 0.55, 0.5); q.closePath(); };
  const oben = q => { q.moveTo(0.5, -0.3); q.bezierCurveTo(0.8, -0.95, 1.35, -1.25, 1.92, -1.12); q.bezierCurveTo(2.02, -1.08, 2.0, -0.96, 1.92, -0.84); q.bezierCurveTo(1.74, -0.5, 1.9, -0.2, 1.62, 0.12); q.bezierCurveTo(1.36, 0.4, 0.9, 0.32, 0.55, 0.3); q.closePath(); };
  if (weiss) { for (const p of [unten, oben]) { c.beginPath(); p(c); strich(c, lw * 2.8, "#fff"); } return; }
  shape(c, unten, MINT_D, INK, lw); inside(c, unten, () => { c.fillStyle = "#74d3b0"; c.beginPath(); c.ellipse(1.1, 0.3, 0.42, 0.26, 0.3, 0, TAU); c.fill(); });
  shape(c, oben, MINT, INK, lw);
  inside(c, oben, () => {
    c.beginPath(); c.moveTo(0.5, -0.32); c.bezierCurveTo(0.8, -0.95, 1.35, -1.25, 1.95, -1.12); strich(c, 0.24, TINTE_H); c.beginPath(); c.moveTo(0.5, -0.32); c.bezierCurveTo(0.8, -0.82, 1.35, -1.09, 1.9, -0.98); strich(c, 0.05, MINT_H);
    c.fillStyle = "#6fd2ae"; c.beginPath(); c.ellipse(1.1, 0.34, 0.8, 0.22, -0.1, 0, TAU); c.fill();
    c.beginPath(); for (const [x, y] of [[1.7, 0.0], [1.3, 0.3]]) { c.moveTo(0.6, -0.05); c.quadraticCurveTo(1.1, -0.1, x, y); } strich(c, 0.035, MINT_D);
  });
  shape(c, oben, null, INK, lw);
  const fx = 1.38, fy = -0.45, fr = boese ? 0.29 : 0.22;
  shape(c, ell(fx, fy, fr * 1.05, fr), boese ? "#fff3b0" : GOLD, INK, lw * 0.7); shape(c, ell(fx - (boese ? 0.07 : 0), fy + (boese ? 0.05 : 0), fr * 0.55), INK, null); shape(c, ell(fx + 0.03, fy - 0.05, fr * 0.18), "#fff", null);
  if (boese) { c.beginPath(); c.moveTo(fx - 0.36, fy - 0.06); c.lineTo(fx + 0.34, fy - 0.36); strich(c, lw * 1.9, INK); }
}
const muetze = (c, lw = 4, F = null) => { // Schlafmütze, 0,0 = Mitte Rand, etwa 40 breit. F: Schattenfarben [dunkel, hell]
  const p = q => { q.moveTo(-20, 0); q.quadraticCurveTo(-18, -36, 6, -48); q.quadraticCurveTo(34, -56, 50, -22); q.quadraticCurveTo(30, -32, 20, 0); q.closePath(); };
  shape(c, p, F ? F[0] : TINTE_H, F ? F[0] : INK, lw); inside(c, p, () => { c.beginPath(); for (const x of [-6, 12, 30]) { c.moveTo(x - 10, 4); c.lineTo(x + 8, -58); } strich(c, 6, F ? F[1] : MINT_H); });
  shape(c, p, null, F ? F[0] : INK, lw); shape(c, box(-25, -7, 50, 14, 7), F ? F[0] : CREME, F ? F[0] : INK, lw); shape(c, ell(52, -16, 10), F ? F[0] : CREME, F ? F[0] : INK, lw);
};
/** Kleine Motte von vorn, Körper 0,0, etwa 90 breit. o: schlaf, muetze, col, t, blick [x,y] */
function motte(c, o = {}) {
  const F = o.schatten, K0 = F ? F[0] : INK, f = o.schlaf ? 1 : 0.82 + 0.18 * Math.sin((o.t || 0) * 16 + (o.ph || 0)), col = F ? F[0] : o.col || MINT, L = o.lw || 4;
  for (const d of [-1, 1]) at(c, 0, 0, d * (o.schlaf ? 0.42 : o.heb || 0), d * f, () => {
    shape(c, q => { q.moveTo(6, 4); q.bezierCurveTo(26, 0, 44, 10, 36, 26); q.bezierCurveTo(28, 38, 10, 26, 6, 12); }, F ? F[0] : shade(col, -0.25), K0, L);
    shape(c, q => { q.moveTo(6, -4); q.bezierCurveTo(16, -30, 40, -38, 52, -32); q.bezierCurveTo(58, -26, 46, -14, 46, -2); q.bezierCurveTo(42, 14, 18, 14, 6, 8); q.closePath(); }, col, K0, L);
    shape(c, ell(34, -14, 7), F ? F[1] : GOLD, K0, L * 0.6);
  }, 1);
  for (const d of [-1, 1]) { c.beginPath(); if (o.schlaf) { c.moveTo(d * 13, -9); c.quadraticCurveTo(d * 24, -12, d * 29, -25); } else { c.moveTo(d * 5, -18); c.quadraticCurveTo(d * 8, -32, d * 18, -36); } strich(c, L * 1.9, K0); if (!F) strich(c, L * 0.8, GOLD); }
  shape(c, pelz(0, 2, 17, 22, 11, 0.2), F ? F[0] : CREME, K0, L);
  if (o.schlaf) { c.beginPath(); for (const d of [-7, 7]) { c.moveTo(d - 4, 2); c.quadraticCurveTo(d, 7, d + 4, 2); } strich(c, 3, F ? F[1] : INK); }
  else if (!F) { const [bx, by] = o.blick || [1, 0]; for (const d of [-7, 7]) { shape(c, ell(d, 0, 5.6, 6.6), INK, null); shape(c, ell(d + bx * 2, -2 + by * 2.4, 2.2), "#fff", null); } }
  if (!F || o.schlaf) { c.beginPath(); c.moveTo(-3, 11); c.quadraticCurveTo(0, 14, 3, 11); strich(c, 2.4, F ? F[1] : INK); }
  if (o.muetze) at(c, 1, -14, -0.08, 0.86, () => muetze(c, 5, F));
}
/** Schattenbild: dieselbe Zeichnung, nur dunkel; durch Flügeltupfen und Mützenstreifen scheint das Licht */
const schattenmotte = (c, dunkel, hell, o) => motte(c, { t: 0.1, lw: 4.5, ...o, schatten: [dunkel, hell] });
/** Flugweg aus weißen Punkten: ort(0..1), Punkte wandern nach vorn */
function punkte(c, ort, n, t, r = 7) { for (let i = 0; i < n; i++) { const [x, y] = ort(clamp((i + (t * 1.6) % 1) / n, 0, 1)); shape(c, ell(x, y, r), "#fffbe6", INK, 3.5); } }
/** Glühwürmchen, blickt nach rechts, etwa 50 lang */
function gluehwurm(c, o = {}) {
  const t = o.t || 0, hell = 0.8 + 0.2 * Math.sin(t * 7);
  glow(c, -16, 4, 74 * hell, "255,214,110", 0.95);
  for (const d of [0, 1]) at(c, o.muetze ? -8 : -2, -9, (o.muetze ? -2 : -0.9) - d * 0.5 + Math.sin(t * 40) * 0.12, 1, () => shape(c, ell(15, 0, 17, 7), "rgba(214,251,232,.92)", INK, 3.4));
  shape(c, ell(-17, 4, 17, 13), "#ffe88a", INK, 4); shape(c, ell(-19, 1, 8, 5), "#fffbe0", null);
  c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-8, 4, -14, 16); strich(c, 3, "#d99a2a");
  shape(c, ell(10, 0, 15, 14.5), TINTE_H, INK, 4);
  if (o.muede) { shape(c, ell(13, 0, 5.5, 6), "#fff", INK, 2.4); shape(c, ell(14, 2, 2.7), INK, null); c.beginPath(); c.moveTo(8, -1); c.lineTo(19, -1); strich(c, 3, INK); c.beginPath(); c.moveTo(9, 9); c.quadraticCurveTo(13, 12, 17, 9); strich(c, 2.4, INK); }
  else { shape(c, ell(14, -1, 6, 7), "#fff", INK, 2.4); shape(c, ell(16, -1, 3), INK, null); c.beginPath(); c.arc(16, 6, 5, 0.3, 2.2); strich(c, 2.6, INK); }
  if (o.muetze) at(c, 8, -12, -0.35, 0.72, () => muetze(c, 5));
  else { c.beginPath(); c.moveTo(14, -13); c.quadraticCurveTo(18, -26, 28, -26); strich(c, 3.4, INK); }
}
/** Papierlaterne, Mitte 0,0, Radius r; an 0..1 */
function laterne(c, r, an, o = {}) {
  const L = o.lw || 6, p = ell(0, 0, r, r * 0.86);
  if (an > 0.02 && !o.ohneGlanz) { glow(c, 0, 0, r * 3, LICHT, 0.75 * an); glow(c, 0, 0, r * 1.7, "255,226,160", 0.8 * an); }
  shape(c, p, "#40599c", INK, L);
  inside(c, p, () => {
    c.fillStyle = lin(c, -r, r, [[0, "#5b7ac0"], [0.55, "#40599c"], [1, "#2a3d7c"]]); c.fillRect(-r, -r, 2 * r, 2 * r);
    if (an > 0.02) { const a = c.globalAlpha; c.globalAlpha = a * an; const g = c.createRadialGradient(0, r * 0.12, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, "#fffbe6"); g.addColorStop(0.38, "#ffe3a0"); g.addColorStop(0.8, "#ffb05c"); g.addColorStop(1, "#ee7f3e"); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.globalAlpha = a; }
    c.beginPath(); for (const k of [-0.62, -0.32, 0, 0.32, 0.62]) { const b = r * Math.sqrt(1 - k * k); c.moveTo(-b, k * r * 0.86); c.quadraticCurveTo(0, k * r * 0.86 + r * 0.1, b, k * r * 0.86); } strich(c, r * 0.035, an > 0.5 ? "rgba(196,92,40,.6)" : "rgba(14,26,74,.6)");
    c.save(); c.globalAlpha *= 0.55; c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-r * 0.5, -r * 0.42, r * 0.2, r * 0.09, -0.6, 0, TAU); c.fill(); c.restore();
  });
  shape(c, p, null, INK, L);
  for (const y of [-0.9, 0.9]) shape(c, box(-r * 0.36, y * r - r * 0.09, r * 0.72, r * 0.18, r * 0.07), an > 0.5 ? "#c4682e" : TINTE_D, INK, L * 0.85);
  c.beginPath(); c.moveTo(0, r * 0.98); c.lineTo(0, r * 1.14); strich(c, L * 0.8, INK); shape(c, q => { q.moveTo(-r * 0.09, r * 1.14); q.lineTo(r * 0.09, r * 1.14); q.lineTo(r * 0.14, r * 1.46); q.lineTo(-r * 0.14, r * 1.46); q.closePath(); }, an > 0.5 ? GOLD : MINT_D, INK, L * 0.7);
}
/** Mondblüte von vorn: runder Trichter mit fünf weichen Zipfeln und Sternfalten */
function mondbluete(c, r, L = 6, rot = 0, dunkel = 0, sy = 1) {
  const p = q => { const n = 5; for (let k = 0; k < n; k++) { const a = rot + k * TAU / n, m = TAU / n; const P = (w, d) => [Math.cos(a + w * m) * r * d, Math.sin(a + w * m) * r * d * sy]; if (!k) q.moveTo(...P(0, 0.86)); q.bezierCurveTo(...P(0.1, 1.02), ...P(0.32, 1.02), ...P(0.5, 1.09)); q.bezierCurveTo(...P(0.68, 1.02), ...P(0.9, 1.02), ...P(1, 0.86)); } q.closePath(); };
  shape(c, p, CREME, INK, L);
  inside(c, p, () => {
    c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.05); g.addColorStop(0, "#ffd27a"); g.addColorStop(0.2, "#fff0c8"); g.addColorStop(0.62, "#fffaf0"); g.addColorStop(0.86, "#e3f7ec"); g.addColorStop(1, "#a9e6cf"); c.fillStyle = g; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    c.fillStyle = "rgba(120,205,180,.5)"; c.beginPath(); for (let k = 0; k < 5; k++) { const a = rot + (k + 0.5) * TAU / 5; c.moveTo(Math.cos(a - 0.9) * r * 0.16, Math.sin(a - 0.9) * r * 0.16); c.quadraticCurveTo(Math.cos(a - 0.12) * r * 0.5, Math.sin(a - 0.12) * r * 0.5, Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02); c.quadraticCurveTo(Math.cos(a + 0.12) * r * 0.5, Math.sin(a + 0.12) * r * 0.5, Math.cos(a + 0.9) * r * 0.16, Math.sin(a + 0.9) * r * 0.16); } c.fill();
    if (dunkel) { c.fillStyle = `rgba(34,58,140,${dunkel})`; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); }
  });
  shape(c, p, null, INK, L);
  if (sy < 1) return;
  shape(c, ell(0, 0, r * 0.15), "#d98a3a", INK, L * 0.7); for (let k = 0; k < 5; k++) shape(c, ell(Math.cos(k * TAU / 5 + 0.4) * r * 0.1, Math.sin(k * TAU / 5 + 0.4) * r * 0.1, r * 0.055), "#fff0b0", INK, L * 0.4);
}
/** Halb offene Mondblüte von der Seite, Stiel bei 0,0, öffnet nach oben, Höhe etwa 1.5 r */
function halbbluete(c, r, L = 5) {
  shape(c, q => { q.moveTo(-r * 0.12, 0); q.bezierCurveTo(-r * 0.2, -r * 0.6, -r * 0.6, -r * 0.7, -r * 0.82, -r * 1.12); q.quadraticCurveTo(-r * 0.45, -r * 1.42, 0, -r * 1.36); q.quadraticCurveTo(r * 0.45, -r * 1.42, r * 0.82, -r * 1.12); q.bezierCurveTo(r * 0.6, -r * 0.7, r * 0.2, -r * 0.6, r * 0.12, 0); q.closePath(); }, lin(c, -r * 1.4, 0, [[0, "#fffaf0"], [0.55, "#e8f6e6"], [1, MINT]]), INK, L);
  shape(c, q => { q.moveTo(-r * 0.82, -r * 1.12); q.quadraticCurveTo(-r * 0.4, -r * 0.88, 0, -r * 0.98); q.quadraticCurveTo(r * 0.4, -r * 0.88, r * 0.82, -r * 1.12); q.quadraticCurveTo(r * 0.45, -r * 1.42, 0, -r * 1.36); q.quadraticCurveTo(-r * 0.45, -r * 1.42, -r * 0.82, -r * 1.12); }, "#ffe0a0", INK, L * 0.8);
  c.beginPath(); c.moveTo(0, -r * 0.94); c.quadraticCurveTo(-r * 0.04, -r * 0.5, 0, -r * 0.2); strich(c, L * 0.7, MINT_D);
  shape(c, q => { q.moveTo(-r * 0.24, -r * 0.34); q.lineTo(-r * 0.06, -r * 0.2); q.lineTo(r * 0.02, -r * 0.42); q.lineTo(r * 0.1, -r * 0.2); q.lineTo(r * 0.26, -r * 0.34); q.quadraticCurveTo(r * 0.2, r * 0.1, 0, r * 0.1); q.quadraticCurveTo(-r * 0.2, r * 0.1, -r * 0.24, -r * 0.34); }, BLATT, INK, L * 0.8);
}
const herzblatt = (c, r, col = BLATT, L = 5) => { // Stiel bei 0,0, Spitze nach +x
  const p = q => { q.moveTo(0, 0); q.bezierCurveTo(-r * 0.3, -r * 0.8, r * 0.7, -r * 0.8, r * 1.4, 0); q.bezierCurveTo(r * 0.7, r * 0.8, -r * 0.3, r * 0.8, 0, 0); };
  shape(c, p, col, INK, L); inside(c, p, () => { c.fillStyle = "rgba(143,232,194,.28)"; c.fillRect(-r, -r, r * 3, r); c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 1.3, 0); for (const d of [-1, 1]) for (const x of [0.3, 0.65]) { c.moveTo(r * x, 0); c.lineTo(r * (x + 0.25), d * r * 0.42); } strich(c, L * 0.55, "rgba(160,240,210,.6)"); }); shape(c, p, null, INK, L);
};
/** Schlafende Tulpe, Fuß 0,0, Höhe h; auf 0..1: klappt auf */
function tulpe(c, h, neig, col = "#5a5bb8", L = 5, auf = 0) {
  rohr(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(0, -h * 0.6, neig, -h * 0.8); }, 9, BLATT);
  shape(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(-h * 0.26, -h * 0.2, -h * 0.22, -h * 0.55); q.quadraticCurveTo(-h * 0.02, -h * 0.3, 0, 0); }, BLATT, INK, L);
  at(c, neig, -h * 0.8, neig / h * 1.6, h / 150, () => {
    if (auf > 0.05) {
      for (const d of [-1, 1]) at(c, 0, 0, d * 0.95 * auf, 1, () => shape(c, q => { q.moveTo(0, 6); q.bezierCurveTo(-26, -6, -22, -56, 0, -74); q.bezierCurveTo(22, -56, 26, -6, 0, 6); }, col, INK, L));
      glow(c, 0, -46, 60, "255,214,120", 0.9 * auf); for (const d of [-1, 1]) at(c, 0, 0, d * 0.42 * auf, 1, () => shape(c, q => { q.moveTo(0, 6); q.bezierCurveTo(-26, -6, -20, -50, 0, -64); q.bezierCurveTo(20, -50, 26, -6, 0, 6); }, shade(col, 0.3), INK, L));
      for (const d of [-1, 1]) shape(c, ell(d * 9, -24, 4.4, 5.4), INK, null); c.beginPath(); c.arc(0, -17, 6, 0.2, 2.94); strich(c, 3.4, INK); return;
    }
    shape(c, q => { q.moveTo(0, 6); q.bezierCurveTo(-40, 4, -34, -50, -4, -66); q.bezierCurveTo(34, -50, 40, 4, 0, 6); }, col, INK, L);
    shape(c, q => { q.moveTo(-4, 6); q.bezierCurveTo(-22, -10, -18, -44, -4, -66); q.bezierCurveTo(16, -44, 18, -10, -4, 6); }, shade(col, 0.22), INK, L * 0.7);
    c.beginPath(); for (const d of [-7, 7]) { c.moveTo(d - 5, -22); c.quadraticCurveTo(d, -16, d + 5, -22); } strich(c, 3.4, INK);
  });
}
function halme(c, x0, x1, y, h0, h1, n, seed, col, L = 0) {
  const r = rng(seed); c.beginPath(); for (let i = 0; i < n; i++) { const x = mix(x0, x1, (i + r()) / n), h = r(h0, h1), b = r(6, 11), n0 = r(-0.4, 0.4) * h; c.moveTo(x - b, y); c.quadraticCurveTo(x - b * 0.3, y - h * 0.6, x + n0, y - h); c.quadraticCurveTo(x + b * 1.1, y - h * 0.5, x + b, y); } c.fillStyle = col; c.fill(); if (L) strich(c, L, INK);
}
const augen = (c, x, y, r, w = 0.4) => { for (const d of [-1, 1]) { shape(c, ell(x + d * r * 1.25, y, r, r * 1.1), "#fff6c8", null); shape(c, ell(x + d * r * 1.25 + Math.cos(w) * r * 0.42, y + Math.sin(w) * r * 0.45, r * 0.52), INK, null); } };
/** Schnecke mit Sonnenbrille, blickt nach links, Fuß bei 0,0 */
function schnecke(c, t) {
  const at0 = Math.sin(t * 2) * 1.5;
  shape(c, q => { q.moveTo(-74, -4); q.bezierCurveTo(-92, -12, -90, -46, -66, -48); q.bezierCurveTo(-44, -48, -44, -22, -24, -20); q.lineTo(50, -18); q.quadraticCurveTo(78, -8, 86, 0); q.lineTo(-66, 0); q.closePath(); }, "#ffd9a8", INK, 5);
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-64 + d * 7, -46); c.quadraticCurveTo(-64 + d * 12, -58, -62 + d * 18, -62 + at0); strich(c, 10, INK); strich(c, 4.5, "#ffd9a8"); }
  at(c, 14, -44, 0, 1 + at0 * 0.008, () => { shape(c, ell(0, 0, 42, 38), "#e8784a", INK, 5); shape(c, ell(-8, -10, 27, 21), "#f79a62", null); c.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * 13.5, q = 3 + a * 2.35; c.lineTo(2 + Math.cos(a) * q, 2 + Math.sin(a) * q * 0.92); } strich(c, 5, INK); });
  shape(c, q => { q.roundRect(-93, -40, 23, 16, [3, 3, 9, 9]); q.roundRect(-67, -40, 23, 16, [3, 3, 9, 9]); }, INK, INK, 4); c.beginPath(); c.moveTo(-72, -37); c.lineTo(-66, -37); strich(c, 4, INK); c.beginPath(); c.moveTo(-89, -36); c.lineTo(-81, -29); c.moveTo(-63, -36); c.lineTo(-55, -29); strich(c, 3, MINT);
  c.beginPath(); c.moveTo(-76, -14); c.quadraticCurveTo(-70, -9, -63, -14); strich(c, 3, INK);
}

// ---------- 1. Arena ----------
const LAT = [M - 470, M, M + 470], LY = [18, -30, 18], LR = 92;
/** Ablauf: 0 bis 2,5 s zieht es den Ball in die Laterne, dort leuchtet er kurz durchs Papier, dann fällt er unter der Quaste in den Lichtkreis; danach die andere Seite */
const TAKT = 3.6, FLUG = 2.5, WERFER = 600;
const takt = t => { const n = Math.floor(t / TAKT); return { d: n % 2 ? -1 : 1, f: t - n * TAKT }; };
const bez = (a, b, c, d, u) => { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; };
const spiegel = (d, [x, y]) => [M + (x - M) * d, y];
/** Flug vom Kopf: normaler Bogen, dann biegt ihn das Licht nach oben (für d = -1 gespiegelt) */
const bahn = u => u < 0.42 ? [bez(648, 684, 780, 890, u / 0.42), bez(512, 318, 262, 262, u / 0.42)] : [bez(890, 1040, 1140, LAT[2], (u - 0.42) / 0.58), bez(262, 262, 66, LY[2], (u - 0.42) / 0.58)];
const IN = 0.34, RAUS = 196;   // so lange steckt er in der Laterne; dort kommt er heraus
function ballOrt(t) {
  const { d, f } = takt(t), u = clamp(f / FLUG, 0, 1), g = f - FLUG, q = clamp((g - IN) / (TAKT - FLUG - IN - 0.08), 0, 1);
  const [x, y] = spiegel(d, g < IN ? bahn(u) : [LAT[2], RAUS + 300 * q * q]), nah = Math.hypot(x - LAT[1 + d], y - LY[1 + d]);
  return { x, y, u, d, f, drin: g < IN ? 1 - smooth((nah - 62) / 46) : 1 - smooth((g - IN) / 0.08) };
}
/** Sogringe: ein Trichter aus Licht am Lampionrand, der den Ball hineinzieht */
function sog(c, t) {
  const { d, f } = takt(t), k = smooth((f - 0.9) / 0.5) * smooth((FLUG + 0.15 - f) / 0.2); if (k <= 0) return;
  c.save(); c.globalAlpha *= k;
  at(c, LAT[1 + d], LY[1 + d], 0, d, () => { c.rotate(-0.42); for (let i = 2; i >= 0; i--) {
    const u = (i + 1 - (t * 1.1 + 0.55) % 1) / 3, x = -(LR * 0.92 + u * 150), h = 24 + u * 62; c.save(); c.globalAlpha *= Math.min(1, (1 - u) * 5);
    c.beginPath(); c.ellipse(x, 0, h * 0.36, h, 0, 0, TAU); strich(c, 15, INK); strich(c, 7.5, "#ffe9a0"); c.restore();
  } }, 1);
  c.restore();
}
/** Riesenschatten dessen, der unter der Laterne steht, mit Schlafmütze: liegt auf den Hügeln */
const umrisse = new Map(); let imLicht = null;
function umriss(ch) {
  if (umrisse.has(ch)) return umrisse.get(ch);
  const cv = document.createElement("canvas"); cv.width = cv.height = 500; const x = cv.getContext("2d"); x.lineJoin = x.lineCap = "round"; drawHead(x, ch, 250, 290, 100, { dir: 1, mood: "", look: 0, t: 1 });
  at(x, 250, 202, 0, 3, () => muetze(x, 4, ["#000", "#000"]), 2.5); x.globalCompositeOperation = "source-in"; x.fillStyle = "#14286a"; x.fillRect(0, 0, 500, 500);
  x.globalCompositeOperation = "destination-out"; for (const d of [-1, 1]) { x.beginPath(); x.arc(250 + d * 34, 292, 17, 0.15, Math.PI - 0.15); x.lineWidth = 9; x.stroke(); }   // schläft
  at(x, 250, 202, 0, 3, () => { x.beginPath(); x.moveTo(-18, -9); x.quadraticCurveTo(-16, -36, 6, -47); x.quadraticCurveTo(26, -50, 38, -36); x.quadraticCurveTo(24, -26, 18, -9); x.closePath(); x.clip(); x.beginPath(); for (const q of [-9, 7, 23]) { x.moveTo(q - 5, -9); x.lineTo(q + 9, -58); } strich(x, 5.5, "rgba(0,0,0,.75)"); }, 2.5);   // durch die Streifen scheint Licht
  umrisse.set(ch, cv); return cv;
}
const HU = [190, 112, 170, 0.6], huegelY = (x, [y, a, k, p]) => y - Math.abs(Math.sin(x / k + p)) * a - Math.abs(Math.sin(x / k * 2.7 + p)) * a * 0.3;
const schattenX = d => d > 0 ? 692 : 1234;   // je unter einer Hügelkuppe
function riesenschatten(c, t) {
  const { d } = takt(t), k = an(t, 1 + d); if (!imLicht || k < 0.05) return; const x = schattenX(d);
  c.save(); c.beginPath(); c.moveTo(x - 300, FT); for (let q = x - 300; q <= x + 300; q += 14) c.lineTo(q, huegelY(q, HU)); c.lineTo(x + 300, FT); c.closePath(); c.clip(); c.globalAlpha *= k;
  glow(c, x, 215, 240, "255,220,150", 0.75, 0.8); c.globalAlpha *= 0.88; const g = 1.02 + 0.02 * Math.sin(t * 1.6), n = 250 * g; at(c, x, 274, Math.sin(t * 0.8) * 0.02, 1, () => c.drawImage(umriss(imLicht), -n / 2, -n * 0.58, n, n)); c.restore();
}
/** Wie hell brennt Laterne i: kurz vor dem Wechsel flackert die nächste */
function an(t, i) { const { d, f } = takt(t), ich = i === 1 + d, r = TAKT - f; if (ich) return smooth(f / 0.35); if (i === 1 - d) return Math.max(t > TAKT ? 1 - smooth(f / 0.3) : 0, r < 0.8 ? 0.45 * Math.sin((0.8 - r) * 8) ** 2 : 0); return 0; }
/** Wohin alle schauen: zur Laterne, und schon zur nächsten, sobald sie flackert */
function licht0(t) { const { d, f } = takt(t); return mix(LAT[1 + d], LAT[1 - d], smooth((f - TAKT + 0.7) / 0.35)); }
const arena = {
  bg(b, R) {
    const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#0f1a52"], [0.45, "#1d3b8c"], [0.8, "#2b77a0"], [1, "#4fb4ab"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    const r = rng(11); for (let i = 0; i < 46; i++) { b.fillStyle = `rgba(214,251,232,${r(0.35, 0.9)})`; b.beginPath(); b.arc(r(R.x0, R.x1), r(R.y0, 60), r(1.4, 3.4), 0, TAU); b.fill(); }
    glow(b, 250, -165, 150, "214,251,232", 0.4); shape(b, q => { q.arc(250, -165, 46, 0.55, 4.95); q.quadraticCurveTo(222, -160, 289, -141); }, MINT_H, INK, 5);
    // ferne Hecken und Baumkronen
    const huegel = (y, col, a, k, p) => { b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 14) b.lineTo(x, huegelY(x, [y, a, k, p])); b.lineTo(R.x1, FT); b.closePath(); b.fillStyle = col; b.fill(); };
    huegel(HU[0], "#275f96", ...HU.slice(1)); huegel(252, "#1f4c83", 60, 120, 2);
    haus(b, 474, 324, 0.68);
    // Mondblüten an den Seiten
    const stiel = pts => rohr(b, q => { q.moveTo(pts[0], pts[1]); q.bezierCurveTo(...pts.slice(2)); }, 16, BLATT);
    stiel([70, 340, 40, 250, 130, 200, 140, 90]); stiel([250, 338, 270, 290, 262, 260, 268, 230]); stiel([1700, 340, 1730, 250, 1630, 200, 1640, 80]); stiel([1490, 338, 1476, 300, 1484, 260, 1484, 236]);
    at(b, 84, 262, -2.6, 1, () => herzblatt(b, 62, BLATT)); at(b, 96, 280, -0.2, 1, () => herzblatt(b, 66, "#2b7f86")); at(b, 1690, 262, -0.4, 1, () => herzblatt(b, 62, BLATT)); at(b, 1676, 286, 3.3, 1, () => herzblatt(b, 66, "#2b7f86"));
    at(b, 138, 74, -0.12, 1, () => mondbluete(b, 146, 7, 0.3, 0.07), 0.94); at(b, 1640, 62, 0.14, 1, () => mondbluete(b, 152, 7, -0.1), 0.94);
    at(b, 268, 240, 0.12, 1, () => halbbluete(b, 60, 6)); at(b, 1484, 246, -0.16, 1, () => halbbluete(b, 56, 6));
    halme(b, R.x0, R.x1, FT + 6, 22, 60, 105, 5, "#1b5570"); halme(b, R.x0, R.x1, FT + 8, 14, 42, 130, 9, "#2f8a86");
    // Moos: hell und ruhig
    K.boden(b, R, "#a4f0c8", "#95e4ba", null, "#123a5a");
    const q = rng(21); for (let i = 0; i < 46; i++) { const y = q(FT + 18, 710), x = at3(q(R.x0, R.x1), y), s = 0.5 + (y - FT) / 500, rx = q(30, 74) * s; b.fillStyle = i % 2 ? "rgba(190,246,214,.32)" : "rgba(48,136,124,.17)"; b.beginPath(); b.ellipse(x, y, rx, rx * 0.2, 0, 0, TAU); b.fill(); }
    for (let i = 0; i < 26; i++) { const y = q(FT + 26, 700), x = at3(q(R.x0, R.x1), y); b.beginPath(); for (const d of [-6, 0, 6]) { b.moveTo(x + d * 0.5, y); b.lineTo(x + d, y - 11); } strich(b, 3, "rgba(38,120,112,.45)"); }
    K.fieldLines(b, "rgba(255,255,255,.72)", R);
    b.fillStyle = linX(b, R.x0, R.x1, [[0, "rgba(22,36,92,.42)"], [0.16, "rgba(22,36,92,.1)"], [0.5, "rgba(22,36,92,.14)"], [0.84, "rgba(22,36,92,.04)"], [1, "rgba(22,36,92,.34)"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  },
  mid(c, s) {
    const t = s.t;
    glow(c, 453, 274, 90, LICHT, 0.45 + 0.06 * Math.sin(t * 1.7));
    const lx = licht0(t), sx = schattenX(takt(t).d); riesenschatten(c, t);
    // Tulpen neigen sich zum Licht, die Augen im Gebüsch schauen dem Riesenschatten nach
    for (const [x, h, col] of [[1052, 74, "#5a5bb8"], [1102, 58, "#4a6bd0"], [1152, 78, "#6a52ac"]]) at(c, x, 328, 0, 1, () => tulpe(c, h, clamp((lx - x) / 14, -20, 20), col));
    for (const [x, y, q, ph] of [[590, 276, 9, 0], [1012, 302, 7, 1.3], [1216, 290, 7, 2.1], [338, 292, 6, 3]]) if (Math.abs(x - sx) > 90 && (t + ph) % 4.3 > 0.14) augen(c, x, y, q, Math.atan2(200 - y, sx - x));
    for (let i = 0; i < 10; i++) { const [u, v] = streu(i + 3), x = u * W + Math.sin(t * 0.7 + i) * 40, y = 150 + v * 170 + Math.cos(t * 0.9 + i * 2) * 20, a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); glow(c, x, y, 20, "255,224,130", 0.8 * a); c.fillStyle = `rgba(255,248,205,${0.4 + 0.6 * a})`; c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); }
  },
};
function haus(b, x, y, gr) { // schiefes Gartenhaus, nur ein Fenster brennt
  at(b, x, y, -0.02, gr, () => {
    shape(b, box(56, -262, 32, 70, 4), "#38559c", INK, 5); shape(b, box(49, -268, 46, 14, 4), "#4a6bd0", INK, 5);
    shape(b, box(-104, -140, 208, 146, 4), "#3c5fa8", INK, 6); b.fillStyle = "rgba(15,26,82,.28)"; b.fillRect(38, -137, 63, 140); b.beginPath(); for (let k = -76; k < 100; k += 26) { b.moveTo(k, -126); b.lineTo(k, 2); } strich(b, 3, "rgba(15,26,82,.35)");
    const dach = poly([[-134, -128], [-82, -232], [78, -238], [132, -128]]); shape(b, dach, "#27418a", INK, 6);
    inside(b, dach, () => { b.beginPath(); for (let j = 0; j < 4; j++) for (let k = -6; k < 7; k++) { const px = k * 26 + (j % 2) * 13, py = -212 + j * 26; b.moveTo(px - 13, py); b.quadraticCurveTo(px, py + 18, px + 13, py); } strich(b, 3.5, "#4a6bd0"); }); shape(b, dach, null, INK, 6);
    shape(b, q => { q.moveTo(36, 4); q.lineTo(36, -66); q.quadraticCurveTo(60, -98, 84, -66); q.lineTo(84, 4); }, "#1c2f70", INK, 5); shape(b, ell(74, -40, 4), GOLD, null);
    shape(b, box(-72, -112, 82, 78, 10), "#ffd98a", INK, 6); inside(b, box(-72, -112, 82, 78, 10), () => { b.fillStyle = lin(b, -112, -34, [[0, "#fff3c4"], [1, "#ffb765"]]); b.fillRect(-72, -112, 82, 78); b.fillStyle = "#e88b56"; b.beginPath(); b.moveTo(-72, -112); b.quadraticCurveTo(-40, -96, -72, -56); b.moveTo(10, -112); b.quadraticCurveTo(-22, -96, 10, -56); b.fill(); }); b.beginPath(); b.moveTo(-31, -110); b.lineTo(-31, -36); b.moveTo(-70, -72); b.lineTo(8, -72); strich(b, 5, INK); shape(b, box(-80, -38, 98, 12, 4), "#4a6bd0", INK, 5);
  });
}
function licht(c, t) { // Kegel und Lichtkreis unter der brennenden Laterne
  const { d } = takt(t), hell = an(t, 1 + d), x = LAT[1 + d];
  c.save(); c.globalAlpha = hell; c.globalCompositeOperation = "screen";
  for (const [o, u, a] of [[64, 214, 0.34], [40, 144, 0.3]]) { c.fillStyle = lin(c, 60, 630, [[0, `rgba(255,196,104,${a * 1.7})`], [1, `rgba(255,184,92,${a})`]]); c.beginPath(); c.moveTo(x - o, 80); c.lineTo(x + o, 80); c.lineTo(x + u, 628); c.ellipse(x, 628, u, u * 0.21, 0, 0, Math.PI); c.closePath(); c.fill(); }
  c.globalCompositeOperation = "source-over"; c.fillStyle = lin(c, 60, 600, [[0, "rgba(255,206,120,.62)"], [0.55, "rgba(255,206,120,.26)"], [1, "rgba(255,206,120,.1)"]]); c.beginPath(); c.moveTo(x - 52, 80); c.lineTo(x + 52, 80); c.lineTo(x + 182, 628); c.lineTo(x - 182, 628); c.closePath(); c.fill();
  c.globalAlpha = hell * 0.9; c.fillStyle = "#ffdc92"; c.beginPath(); c.ellipse(x, 630, 214, 51, 0, 0, TAU); c.fill(); c.fillStyle = "#fff6d4"; c.beginPath(); c.ellipse(x, 632, 150, 31, 0, 0, TAU); c.fill();
  c.globalAlpha = hell; c.beginPath(); c.ellipse(x, 630, 214, 51, 0, 0, TAU); strich(c, 7, "#ff9f45");
  c.restore();
}
/** Der Weg, der noch kommt: er beginnt erst unter der Quaste und endet auf dem Kopf im Lichtkreis */
function weg(c, t) {
  const { d, f } = takt(t); if (f > FLUG) return; const x = LAT[1 + d];
  c.save(); c.globalAlpha *= smooth(f / 0.3) * smooth((FLUG - f) / 0.12);
  for (let i = 0; i < 5; i++) { const y = 206 + ((i + (t * 1.2) % 1) / 5) * 236, k = Math.min(1, (y - 198) / 24, (450 - y) / 24); if (k > 0) shape(c, ell(x, y, 8.5 * k), "#fffbe6", INK, 4); }
  at(c, x, 474 + Math.sin(t * 6) * 4, 0, 1, () => shape(c, q => { q.moveTo(-36, -24); q.quadraticCurveTo(0, -12, 36, -24); q.quadraticCurveTo(18, 4, 0, 28); q.quadraticCurveTo(-18, 4, -36, -24); q.closePath(); }, "#fffbe6", INK, 6));
  c.restore();
}
function hinten(c, s) {
  const t = s.t, { d, f, u, drin } = ballOrt(t); imLicht = s.p[d > 0 ? 1 : 0].ch;
  c.beginPath(); c.moveTo(-300, -170); c.quadraticCurveTo(LAT[0] * 0.5, -96, LAT[0], -86); c.quadraticCurveTo((LAT[0] + LAT[1]) / 2, -92, LAT[1], -134); c.quadraticCurveTo((LAT[1] + LAT[2]) / 2, -92, LAT[2], -86); c.quadraticCurveTo(LAT[2] + 200, -96, W + 300, -170); strich(c, 11, INK); strich(c, 5, MINT_D);
  for (const x of [130, 250, 560, 720, 1040, 1200, 1530, 1640]) { const y = -98 - Math.abs(((x - LAT[0] + 235) % 470) - 235) * 0.02 - (x < 200 || x > 1560 ? 20 : 0); at(c, x, y, x % 3 ? 0.9 : 2.2, 1, () => herzblatt(c, 13, "#2b7f86", 3.5)); }
  licht(c, t); if (t > 0) weg(c, t);
  LAT.forEach((x, i) => at(c, x, LY[i] - 98, Math.sin(t * 1.1 + i * 2) * 0.03, 1, () => { c.translate(0, 98); const h = an(t, i), voll = i === 1 + d ? drin : 0; c.scale(1 + 0.07 * voll, 1 - 0.05 * voll); laterne(c, LR, h);
    // der verschluckte Ball schimmert durchs Papier, sonst flattert dahinter eine Motte vorbei: Schattenspiel
    if (voll > 0.05) inside(c, ell(0, 0, LR - 3, LR * 0.86 - 3), () => { c.globalAlpha *= voll; shape(c, ell(0, 0, 44), "#e08a45", null); at(c, 0, 0, t * 9, 1, () => { c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(k * TAU / 4) * 24, Math.sin(k * TAU / 4) * 24, Math.cos(k * TAU / 4 + 0.9) * 40, Math.sin(k * TAU / 4 + 0.9) * 40); } strich(c, 6, "#ffd694"); }); });
    else if (h > 0.6) inside(c, ell(0, 0, LR - 3, LR * 0.86 - 3), () => { c.globalAlpha *= (h - 0.6) * 2.5; at(c, Math.sin(t * 0.9 - 1.6) * 60, Math.cos(t * 1.7) * 14, Math.sin(t * 2) * 0.2, 1.15, () => schattenmotte(c, "#e08a45", "#ffd694", { heb: -0.1 })); }); }));
  sog(c, t);
  // Spur des Balls: Goldstaub, am Kopf breit, zum Ball hin schmal und durchsichtig, damit der Ball der Blickfang bleibt
  const n = 80, sp = k => spiegel(d, bahn(k)), rest = f > FLUG ? 1 - smooth((f - FLUG) / 0.4) : 1, b = ballOrt(t);
  if (rest > 0) {
    const pt = []; for (let k = 0; k <= n; k++) { const a = u * k / n, [x, y] = sp(a), [x2, y2] = sp(a + 0.004), l = Math.hypot(x2 - x, y2 - y) || 1; pt.push([x, y, -(y2 - y) / l, (x2 - x) / l]); }
    for (const [w0, w1, col, a0, a1] of [[40, 16, "255,166,74", 0.62, 0.1], [15, 4, "255,226,140", 0.95, 0.3]]) {
      const rand = v => pt.map(([x, y, nx, ny], k) => { const w = mix(w0, w1, k / n) * Math.min(1, 0.25 + k / 14); return [x + nx * v * w / 2, y + ny * v * w / 2]; });
      c.fillStyle = linX(c, pt[0][0], pt[n][0] + d, [[0, `rgba(${col},${a0 * rest})`], [1, `rgba(${col},${a1 * rest})`]]); c.beginPath(); poly([...rand(1), ...rand(-1).reverse()])(c); c.fill("nonzero");
    }
    for (let k = 0; k < 16; k++) { const [a, v] = streu(k + 1), [x, y] = sp(u * a * 0.85); c.fillStyle = `rgba(255,214,110,${0.9 * rest})`; c.beginPath(); c.arc(x + (v - 0.5) * 60, y + ((v * 7) % 1 - 0.5) * 60, 2.5 + v * 2.5, 0, TAU); c.fill(); }
    for (const [dz, i] of [[0.27, 0], [0.47, 1]]) { const k = u - dz; if (k < 0.02) continue; const [x, y] = sp(k), [x2, y2] = sp(k + 0.01), w = Math.atan2(y2 - y, (x2 - x) * d); at(c, x, y + Math.sin(t * 9 + i * 2) * 5, clamp(w, -0.7, 0.7) * d * 0.6, i ? 1.05 : 1.2, () => motte(c, { t, ph: i * 2, col: i ? "#b9a8ff" : MINT, blick: [d, -0.6], lw: 4.5 })); }
  }
  glow(c, b.x, b.y, 120, "255,170,70", 0.8 * (1 - b.drin));
}
function vorn(c, s) {
  at(c, 1668, 708, 0, 0.8, () => { K.schatten(c, 4, 88, 0.25, 2); schnecke(c, s.t); });
}
function ganzvorn(c) { // Halme ganz nah: wir sind so klein wie ein Käfer
  blit(c, layer("nfg-vorn", -320, 560, W + 320, 800, b => { for (const d of [1, -1]) for (const [x, y, n] of d < 0 ? [[-120, 610, 40], [-60, 600, 26], [-28, 640, 8]] : [[-120, 610, 40], [-60, 600, 26], [84, 672, 20], [10, 628, -14], [46, 650, 34], [-28, 640, 8]]) { const X = v => (d > 0 ? v : W - v); shape(b, q => { q.moveTo(X(x - 25), 800); q.quadraticCurveTo(X(x - 22), 720, X(x + n), y); q.quadraticCurveTo(X(x + 26), 720, X(x + 25), 800); }, x % 4 ? "#1d5a78" : "#2f8f8a", INK, 5); } }));
}

// ---------- 2. Kopf: Luna ----------
const luna = {
  back(c, ch, x, y, r, dir, lw, o) {
    const t = o.t ?? 1, m = o.mood || "", staub = o.effort && !m, w = lw / r;
    const heb = m === "angry" ? -0.2 : m === "happy" ? -0.12 : m === "sad" ? 0.5 : 0, fl = 1 + (m === "happy" ? 0.07 : 0.03) * Math.sin(t * (m === "happy" ? 11 : 4)), gr = m === "angry" ? 1.0 : m === "sad" ? 0.8 : 0.88;
    const fuehl = { "": 0.42, happy: 0.3, sad: 1.75, angry: 0.92 }[m] ?? 0.42;
    c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
    for (const weiss of [true, false]) {
      for (const d of [-1, 1]) at(c, 0, 0, d * heb, d * gr * fl, () => fluegel(c, w, weiss, m === "angry"), gr);
      for (const d of [-1, 1]) at(c, d * 0.32, -0.88, d * (fuehl + Math.sin(t * 3 + d) * 0.04), 0.88, () => feder(c, w / 0.88, weiss));
      if (weiss) { c.beginPath(); pelz(0, 0, 1.0, 1.15, 17, 0.1)(c); strich(c, w * 2.8, "#fff"); if (m !== "sad") { c.beginPath(); kragen(c); strich(c, w * 2.8, "#fff"); } }
      else if (m !== "sad") { shape(c, kragen, "#fffdf6", INK, w); inside(c, kragen, () => { c.beginPath(); c.arc(0, 0.06, 1.16, 0, TAU); strich(c, 0.09, "#efcfa6"); }); shape(c, kragen, null, INK, w); }
    }
    if (staub) for (let k = 0; k < 9; k++) { const a = k * TAU / 9 + 0.3, q = 1.5 + 0.2 * (k % 3); shape(c, pelz(Math.cos(a) * q, Math.sin(a) * q * 0.8, 0.2 + 0.05 * (k % 2), 0.26 + 0.05 * (k % 2), 7, k), "#ffe9c4", INK, w * 0.7); shape(c, ell(Math.cos(a + 0.33) * (q + 0.25), Math.sin(a + 0.33) * (q + 0.1) * 0.8, 0.05), "#ffe9c4", null); }
    c.restore();
  },
  face: {
    eye: "slim", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw) {
      const p = pelz(0, 0, 1.0, 1.15, 17, 0.1), w = lw / r; c.save(); c.translate(x, y); c.scale(r, r);
      const g = c.createRadialGradient(-0.35, -0.45, 0.1, 0, 0, 1.12); g.addColorStop(0, "#fffdf6"); g.addColorStop(0.65, CREME); g.addColorStop(1, "#e2bd98"); shape(c, p, g, INK, w);
      c.beginPath(); for (const [px, py, a] of [[-0.72, -0.42, 0.5], [0.76, -0.4, -0.5], [-0.84, 0.05, 0.2], [0.86, 0.06, -0.2], [-0.45, -0.75, 0.9], [0.4, -0.77, -0.9]]) at(c, px, py, a, 1, () => { c.moveTo(-0.07, -0.05); c.quadraticCurveTo(0, 0.08, 0.07, -0.05); }); strich(c, w * 0.6, "#d3a883"); c.restore();
    },
    mouth(c, ch, x, y, r, dir, lw, o, P) {
      const m = P.mood === "angry" && !o.mood ? "staun" : P.mood, w = lw / r, bx = Math.cos(P.look ?? 0) * 0.05, by = Math.sin(P.look ?? 0) * 0.05;
      c.save(); c.translate(x + dir * r * 0.12, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      for (const d of [-1, 1]) {
        c.globalAlpha = 0.5; shape(c, ell(d * 0.6, 0.36, 0.14, 0.1), "#ff9a7a", null); c.globalAlpha = 1;
        const ex = d * 0.35, rx = m === "staun" ? 0.29 : 0.26, ry = m === "staun" ? 0.36 : m === "sad" ? 0.28 : 0.32, e = ell(ex, -0.02, rx, ry);
        if (o.blink && !m) { c.beginPath(); c.moveTo(ex - 0.2, 0); c.quadraticCurveTo(ex, 0.12, ex + 0.2, 0); strich(c, w, INK); continue; }
        const lid = { angry: [-0.01, -0.36], sad: [-0.26, -0.02] }[m]; c.save(); if (lid) { const [i, a] = lid, l = d > 0 ? i : a, q = d > 0 ? a : i; c.beginPath(); c.moveTo(ex - 0.5, l); c.lineTo(ex + 0.5, q); c.lineTo(ex + 0.5, 1); c.lineTo(ex - 0.5, 1); c.clip(); }
        shape(c, e, lin(c, -0.34, 0.32, [[0, INK], [0.5, "#131f58"], [1, "#3b5fd0"]]), INK, w * 0.8);
        inside(c, e, () => {
          shape(c, ell(ex + bx, 0.34, 0.2, 0.14), "rgba(143,232,194,.75)", null);
          if (m === "happy") { glow(c, ex, 0.0, 0.3, "255,190,100", 0.9); shape(c, ell(ex, 0.03, 0.135, 0.12), "#ffb45e", null); shape(c, ell(ex, 0.03, 0.075, 0.12), "#ffe9b0", null); c.beginPath(); c.moveTo(ex - 0.06, -0.1); c.lineTo(ex + 0.06, -0.1); c.moveTo(ex - 0.06, 0.16); c.lineTo(ex + 0.06, 0.16); strich(c, 0.045, "#e0743a"); }
        }); c.restore();
        if (m === "angry") { c.beginPath(); c.moveTo(ex - d * 0.3, -0.05); c.lineTo(ex + d * 0.3, -0.31); strich(c, w * 1.7, INK); }
        if (m === "sad") { c.beginPath(); c.moveTo(ex - d * 0.27, -0.25); c.lineTo(ex + d * 0.27, -0.04); strich(c, w * 1.1, INK); }
        shape(c, ell(ex + 0.08 + bx, (m === "angry" ? 0.02 : -0.15) + by, m === "happy" ? 0.06 : 0.085), "#fff", null); shape(c, ell(ex - 0.08 + bx, 0.1 + by, 0.04), "#fff", null);
        if (m === "sad") shape(c, ell(ex + 0.04, 0.16, 0.09, 0.05), "rgba(255,255,255,.85)", null);
      }
      if (m === "happy") { shape(c, q => { q.moveTo(-0.2, 0.33); q.quadraticCurveTo(0, 0.4, 0.2, 0.33); q.quadraticCurveTo(0.16, 0.66, 0, 0.66); q.quadraticCurveTo(-0.16, 0.66, -0.2, 0.33); }, "#7a1f3b", INK, w * 0.85); shape(c, ell(0, 0.56, 0.1, 0.06), "#ff8a8a", null); }
      else if (m === "sad") { c.beginPath(); c.moveTo(-0.1, 0.46); c.quadraticCurveTo(0, 0.37, 0.1, 0.46); strich(c, w * 0.9, INK); }
      else if (m === "angry") { c.beginPath(); c.moveTo(-0.18, 0.48); c.lineTo(-0.09, 0.42); c.lineTo(0, 0.48); c.lineTo(0.09, 0.42); c.lineTo(0.18, 0.48); strich(c, w * 0.95, INK); }
      else if (m === "staun") shape(c, ell(0, 0.47, 0.09, 0.12), "#7a1f3b", INK, w * 0.8);
      else { c.beginPath(); c.moveTo(-0.13, 0.4); c.quadraticCurveTo(0.01, 0.53, 0.14, 0.38); strich(c, w * 0.95, INK); }
      c.restore();
    },
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const w = lw / r, m = o.mood || ""; c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
    // Schopf
    shape(c, q => { q.moveTo(-0.3, -0.86); q.quadraticCurveTo(-0.3, -1.2, -0.12 + dir * 0.04, -1.3); q.quadraticCurveTo(-0.08, -1.12, 0, -1.08); q.quadraticCurveTo(0.1, -1.26, 0.26 + dir * 0.06, -1.22); q.quadraticCurveTo(0.2, -1.04, 0.32, -0.86); q.quadraticCurveTo(0.14, -0.66, 0.02, -0.72); q.quadraticCurveTo(-0.16, -0.64, -0.3, -0.86); }, "#fffaf0", INK, w * 0.85);
    if (m === "sad") { // in die Flügel gewickelt wie in eine Decke
      for (const d of [1, -1]) { const p = q => { q.moveTo(d * 1.16, 0.0); q.bezierCurveTo(d * 1.34, 0.6, d * 0.9, 1.22, -d * 0.1, 1.2); q.bezierCurveTo(-d * 0.42, 1.14, -d * 0.56, 0.9, -d * 0.46, 0.7); q.bezierCurveTo(d * 0.1, 0.72, d * 0.7, 0.5, d * 1.16, 0.0); q.closePath(); }; c.beginPath(); p(c); shape(c, p, d > 0 ? "#6fd2ae" : MINT, INK, w); inside(c, p, () => { c.beginPath(); c.moveTo(d * 1.18, 0.02); c.bezierCurveTo(d * 0.7, 0.54, d * 0.1, 0.76, -d * 0.5, 0.72); strich(c, 0.2, TINTE_H); }); shape(c, p, null, INK, w); shape(c, ell(d * 0.66, 0.78, 0.15), GOLD, INK, w * 0.65); shape(c, ell(d * 0.66, 0.78, 0.07), INK, null); }
    }
    c.restore();
  },
};
/** Pelzkragen: rechts und links je drei große Zacken, unten frei für den Schuh */
function kragen(q) {
  const P = (g, r) => [Math.cos(g * Math.PI / 180) * r, Math.sin(g * Math.PI / 180) * r], Z = [[2, 1.0], [17, 1.36], [29, 1.12], [42, 1.46], [53, 1.12], [66, 1.36], [78, 1.0], [102, 1.0], [114, 1.36], [127, 1.12], [138, 1.46], [151, 1.12], [163, 1.36], [178, 1.0]];
  q.moveTo(...P(...Z[0])); for (let k = 1; k < Z.length; k++) { const [a, r0] = Z[k - 1], [b, r1] = Z[k]; q.quadraticCurveTo(...P((a + b) / 2, Math.max(r0, r1) * (k === 7 ? 1 : 0.98)), ...P(b, r1)); } q.closePath();
}

// ---------- 3. Schuh: heller Samtpantoffel, einziger Gag ist die Mondspitze ----------
const S_OBEN = q => { q.moveTo(-1.02, 0.6); q.bezierCurveTo(-1.14, 0.2, -1.1, -0.1, -1.04, -0.28); q.lineTo(0.16, -0.5); q.bezierCurveTo(0.8, -0.66, 1.62, -0.3, 1.6, 0.6); q.closePath(); };
const S_MOND = q => { const x = 1.5, y = -0.6, g = 0.55, h = 0.52, P = (a, l) => [x + Math.cos(a) * l, y + Math.sin(a) * l]; q.arc(x, y, h, g - 2.15, g + 2.15); q.bezierCurveTo(...P(g + 1.25, 0.3), ...P(g - 1.25, 0.3), ...P(g - 2.15, h)); q.closePath(); };
const S_SOHLE = q => q.roundRect(-1.14, 0.46, 2.84, 0.38, 0.19);
const S_LOCH = ell(-0.44, -0.4, 0.62, 0.23, -0.18);
const schuh = {
  outline: s => [S_OBEN, S_SOHLE, S_MOND, S_LOCH].map(p => () => { s.c.beginPath(); p(s.c); }),
  draw(s, t = 1, lw) {
    const c = s.c; c.lineJoin = c.lineCap = "round";
    shape(c, S_OBEN, "#6f9bff", INK, lw);
    inside(c, S_OBEN, () => { c.fillStyle = lin(c, -0.6, 0.6, [[0, "#9dbeff"], [0.5, "#6f9bff"], [1, "#4b72de"]]); c.fillRect(-1.3, -1, 3.2, 1.8); c.beginPath(); c.moveTo(0.62, -0.32); c.quadraticCurveTo(1.12, -0.22, 1.28, 0.14); strich(c, 0.13, "rgba(235,243,255,.9)"); });
    shape(c, S_OBEN, null, INK, lw);
    // Einstieg: weiche Kante, innen dunkel
    c.beginPath(); S_LOCH(c); strich(c, 0.2 + lw * 1.6, INK); c.beginPath(); S_LOCH(c); c.fillStyle = "#22356f"; c.fill(); strich(c, 0.2, CREME);
    shape(c, S_SOHLE, "#ffdc9c", INK, lw);
    shape(c, S_MOND, GOLD, INK, lw); inside(c, S_MOND, () => { c.beginPath(); c.arc(1.44, -0.66, 0.44, -0.8, 2); strich(c, 0.09, "#fff0a8"); }); shape(c, S_MOND, null, INK, lw);
  },
};
// ---------- 4. Ball: Mondblütenknospe ----------
/** Zu ist sie eine Spiralkugel in Creme und Mint. Nach harten Schüssen (und wenn sie lange ruht) lüftet sie sich, die Motte schaut heraus */
const BM = "#4fcaa0";
function guck(s) { if (s.hit < 0.7) return Math.sin(clamp(s.hit / 0.7, 0, 1) * Math.PI) ** 0.5; if (Math.hypot(s.vx || 0, s.vy || 0) > 20) return 0; const p = (s.t || 0) % 6; return smooth((p - 3.4) / 0.3) * (1 - smooth((p - 5.4) / 0.3)); }
const rand5 = (r, a) => q => { const P = (w, d) => [Math.cos(a + w) * r * d, Math.sin(a + w) * r * d]; q.moveTo(0, 0); q.bezierCurveTo(...P(-0.9, 0.42), ...P(-0.4, 0.9), ...P(0.35, 1.25)); };
function blueteAuf(c, r, s, o) { // offene Knospe mit Motte
  c.lineJoin = c.lineCap = "round"; const L = r * 0.085, my = -r * (0.38 + 0.44 * o);
  const kopf = pelz(0, 0, r * 0.4, r * 0.47, 11, 0.2), loch = ell(0, -r * 0.4, r * 0.66, r * 0.5);
  const seite = d => q => { q.moveTo(0, r * 0.97); q.bezierCurveTo(d * r * 0.7, r * 0.98, d * r * 1.12, r * 0.4, d * r * 0.98, -r * 0.12); q.quadraticCurveTo(d * r * 0.92, -r * 0.6, d * r * (0.58 + 0.12 * o), -r * 0.98); q.quadraticCurveTo(d * r * 0.56, -r * 0.42, 0, r * 0.1); q.closePath(); };
  const vorne = q => { q.moveTo(-r * 0.5, r * 0.85); q.bezierCurveTo(-r * 0.98, r * 0.4, -r * 0.55, r * 0.02, r * 0.08, -r * 0.3); q.bezierCurveTo(r * 0.62, r * 0.05, r * 0.92, r * 0.4, r * 0.5, r * 0.85); q.quadraticCurveTo(0, r * 1.08, -r * 0.5, r * 0.85); q.closePath(); };
  const fuehler = w => { for (const d of [-1, 1]) at(c, d * r * 0.14, -r * 0.36, d * 0.55, r * 0.42, () => feder(c, 0.13, w)); };
  for (const d of [-1, 1]) { c.beginPath(); seite(d)(c); strich(c, L * 3.4, "#fff"); } at(c, 0, my, 0, 1, () => { c.beginPath(); kopf(c); strich(c, L * 3.4, "#fff"); fuehler(true); });
  c.beginPath(); c.arc(0, 0, r * 1.01, 0, TAU); c.fillStyle = CREME_D; c.fill(); shape(c, loch, "#7a3b1e", INK, L); inside(c, loch, () => glow(c, 0, -r * 0.5, r * 0.8, "255,190,80", 0.95));
  at(c, 0, my, 0, 1, () => {
    fuehler(); shape(c, kopf, CREME, INK, L);
    shape(c, ell(-r * 0.16, r * 0.0, r * 0.11, r * 0.13), INK, null); shape(c, ell(-r * 0.13, r * 0.02, r * 0.04), "#fff", null); c.fillStyle = CREME; c.fillRect(-r * 0.29, -r * 0.15, r * 0.26, r * 0.1); c.beginPath(); c.moveTo(-r * 0.28, -r * 0.05); c.lineTo(-r * 0.04, -r * 0.05); c.moveTo(r * 0.05, 0); c.quadraticCurveTo(r * 0.16, r * 0.09, r * 0.27, 0); strich(c, r * 0.06, INK);
  });
  for (const p of [seite(-1), seite(1), vorne]) { shape(c, p, "#fff6df", null); inside(c, p, () => { c.beginPath(); p(c); strich(c, r * 0.36, BM); }); shape(c, p, null, INK, L); }
  for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + (k - 3.5) * 0.32, q = r * (1.45 + 0.35 * ((k * 0.37 + (s.t || 0) * 0.5) % 1)); shape(c, ell(Math.cos(a) * q, Math.sin(a) * q, r * (0.05 + 0.02 * (k % 3))), GOLD, null); }
}
const ball = {
  draw(c, r, s) {
    c.save(); c.rotate(s.a || 0); c.lineJoin = c.lineCap = "round"; c.fillStyle = "#fff6df"; c.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
    const n = 4; for (let k = 0; k < n; k++) { const a = k * TAU / n, w = TAU / n * 0.36; c.beginPath(); rand5(r, a)(c); c.arc(0, 0, r * 1.25, a + 0.35, a + 0.35 + w); c.bezierCurveTo(Math.cos(a + w - 0.4) * r * 0.9, Math.sin(a + w - 0.4) * r * 0.9, Math.cos(a + w - 0.9) * r * 0.42, Math.sin(a + w - 0.9) * r * 0.42, 0, 0); c.closePath(); c.fillStyle = BM; c.fill(); }
    for (let k = 0; k < n; k++) { c.beginPath(); rand5(r, k * TAU / n)(c); strich(c, r * 0.085, INK); }
    c.restore();
  },
  shade: 0.6,
  over(c, r, s) { // breiter heller Rand, damit er vor Himmel und Moos sofort zu sehen ist
    const o = guck(s), gross = r >= 50; if (o > 0.05) { blueteAuf(c, r, s, o); return; }   // gross: Schaubild auf der Karte, dort klein daneben die offene Blüte
    const b = gross ? 0.13 : 0.24; c.beginPath(); c.arc(0, 0, r * (1.03 + b / 2), 0, TAU); strich(c, r * b, "#fffdf2"); c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); strich(c, r * 0.05, INK); c.beginPath(); c.arc(0, 0, r * (1.03 + b), 0, TAU); strich(c, r * (gross ? 0.07 : 0.1), INK);
    if (gross) at(c, r * 1.04, r * 1.0, 0.12, 1, () => blueteAuf(c, r * 0.46, s, 1));
  },
  trail(c, pts, r) { for (let i = 1; i < pts.length; i++) { const p = pts[i], u = p.age / 0.45; if (u >= 1 || p.k <= 0.01) continue; c.fillStyle = `rgba(255,220,130,${(0.55 * (1 - u) * p.k).toFixed(3)})`; c.beginPath(); c.arc(p.x + Math.sin(p.id * 2.3) * r * 0.5, p.y + Math.cos(p.id * 1.7) * r * 0.5, r * 0.2 * (1 - u * 0.6), 0, TAU); c.fill(); } },
};

// ---------- 5. Rahmen ----------
function rahmen(c, f, x, y, r, t = 1, lw, ebene) {
  const puls = 0.5 + 0.5 * Math.sin(t * 1.3), w = lw / r; c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
  const ranke = (ph, col) => { c.beginPath(); for (let k = 0; k <= 90; k++) { const a = k / 90 * TAU, q = 1.19 + 0.075 * Math.sin(a * 7 + ph); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); strich(c, 0.17, INK); strich(c, 0.17 - w * 1.7, col); };
  if (ebene === "back") {
    c.beginPath(); c.arc(0, 0, 1.19, 0, TAU); strich(c, 0.42, "#fff"); strich(c, 0.34, INK); strich(c, 0.25, "#173a63");
    c.beginPath(); c.arc(0, 0, 1.1, 0, TAU); c.fillStyle = "#223c88"; c.fill(); glow(c, 0, 1.2, 1.7, LICHT, 0.25 + 0.6 * puls);
  } else {
    ranke(0, "#37a08e"); ranke(Math.PI, "#1f6f7c");
    for (const a of [-0.5, 0.75, 2.05, 3.15]) at(c, Math.cos(a) * 1.26, Math.sin(a) * 1.26, a + 0.4, 1, () => herzblatt(c, 0.24, "#5cc9a6", w * 0.85));
    for (const [a, g, k] of [[0.12, 0.8, 0], [2.55, 0.86, 0], [3.68, 0.72, 0]]) at(c, Math.cos(a) * 1.12, Math.sin(a) * 1.12, a + Math.PI / 2, g, () => halbbluete(c, 0.72, w * 1.35));
    // Krone: der Falter
    at(c, 0, -1.42, 0, 1.02, () => {
      const b = 0.44; for (const weiss of [true, false]) { for (const d of [-1, 1]) at(c, 0, 0, d * (-0.1 + 0.05 * Math.sin(t * 3)), d * b, () => fluegel(c, w / b, weiss), b); for (const d of [-1, 1]) at(c, d * 0.09, -0.2, d * 0.5, 0.34, () => feder(c, w / 0.42, weiss)); if (weiss) { c.beginPath(); pelz(0, 0, 0.25, 0.31, 11)(c); strich(c, w * 2.6, "#fff"); } }
      shape(c, pelz(0, 0, 0.25, 0.31, 11), CREME, INK, w * 0.9); for (const d of [-1, 1]) { shape(c, ell(d * 0.1, -0.02, 0.075, 0.09), INK, null); shape(c, ell(d * 0.1, -0.02 + mix(-0.04, 0.045, puls), 0.034), "#ffe9b0", null); } c.beginPath(); c.moveTo(-0.04, 0.11); c.quadraticCurveTo(0, 0.15, 0.04, 0.11); strich(c, w * 0.7, INK);
    });
    c.beginPath(); c.moveTo(0, 1.2); c.lineTo(0, 1.4); strich(c, w * 1.4, INK);
    at(c, 0, 1.51, Math.sin(t * 1.3) * 0.06, 1, () => { glow(c, 0, 0, 0.75, LICHT, 0.35 + 0.6 * puls); laterne(c, 0.31, 0.35 + 0.65 * puls, { lw: w * 0.95, ohneGlanz: true }); });
  }
  c.restore();
}

// ---------- 6. Toranimation: Eins fehlt noch ----------
const GH = 470, gesichter = new Map();
/** Mund in Gesichtspunkten: oben(m), unten(m) für m = -1..1 */
const MU = { b: 43, y: 27, oben: m => -9 + 6 * (1 - m * m), unten: m => -9 + 45 * Math.max(0, 1 - m * m) ** 0.52 };
/** Lücke in der Zahnreihe: Umriss eines Glühwürmchens, Kopf oben, Bauch unten, zwei Flügel */
const WURM = [ell(-10.5, -5.5, 8, 3.8, 0.5), ell(10.5, -5.5, 8, 3.8, -0.5), ell(0, 4.5, 6.6, 9.6), ell(0, -9.5, 5.4, 5)];
/** Gesicht des Schützen als Lichtpunkte; der Mund bleibt frei für die Zahnreihe */
function gesicht(ch) {
  if (gesichter.has(ch)) return gesichter.get(ch);
  const n = 400, cv = document.createElement("canvas"); cv.width = cv.height = n; const x = cv.getContext("2d"), r = 100, X = 200, Y = 215; drawHead(x, ch, X, Y, r, { dir: 1, mood: "happy", look: 0, t: 1 });
  const d = x.getImageData(0, 0, n, n).data, P = []; let y0 = n, y1 = 0; const st = 5.3, fx = X + r * 0.12, my = Y + MU.y;
  for (let j = 0, y = 4; y < n; y += st, j++) for (let q = 4 + (j % 2) * st / 2; q < n; q += st) {
    const k = (Math.round(y) * n + Math.round(q)) * 4; let [a, b, c, al] = [d[k], d[k + 1], d[k + 2], d[k + 3]]; if (al < 200 || (Math.min(a, b, c) > 196 && c >= a)) continue;   // weißer Rand gehört nicht dazu
    const m = (q - fx) / MU.b, dx = Math.abs(q - fx); if (Math.abs(m) < 1.1 && y > my + MU.oben(m) - 6 && y < my + MU.unten(m) + 6) continue;   // der Mund bleibt frei
    const backe = ((dx - 60) / 17) ** 2 + ((y - my - 1) / 11) ** 2 < 1;
    if (!backe && ((dx - 34) / 33) ** 2 + ((y - Y + 2) / 46) ** 2 < 1 || dx < 26 && y > Y && y < my + 50) { // Augen und gemalter Mund: Haut weiter gepunktet, nur um die Lachbögen bleibt es dunkel
      const u = (dx - 34) / 7.6; if (Math.abs(u) < 4.6 && Math.abs(y - (Y - 20 + u * u * 2.6)) < 9) continue;
      const m0 = (Math.round(Y - 4) * n + Math.round(fx)) * 4; [a, b, c, al] = [d[m0], d[m0 + 1], d[m0 + 2], 255];
    }
    const kontur = !backe && (Math.abs(a - 10) + Math.abs(b - 18) + Math.abs(c - 48) < 60 || (Math.max(a, b, c) < 238 && b - a > 1 && c - a < 40 && c > a && c - b > 1)); if (kontur) [a, b, c] = [70, 112, 240];   // Konturen als blaue Lichter: Flügel und Haare bleiben geschlossen
    if (backe) [a, b, c] = [255, 138, 160];
    const h = Math.max(a, b, c), f = h < 170 ? 170 / Math.max(40, h) : 1; a = Math.min(255, a * f + 14); b = Math.min(255, b * f + 14); c = Math.min(255, c * f + 14);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y); P.push({ x: q, y, kontur, col: `rgb(${a | 0},${b | 0},${c | 0})` });
  }
  const k = GH / (y1 - y0), ort = p => { p.x = (p.x - X) * k; p.y = (p.y - y1) * k; };
  // zuerst der Umriss, von oben nach unten, danach füllt sich das Gesicht
  P.forEach((p, i) => { const [u, v] = streu(i), h = clamp((p.y - y0) / (y1 - y0), 0, 1); ort(p); p.t = p.kontur ? 0.18 + h * 0.3 + u * 0.1 : 0.5 + u * 0.34; p.v = streu(i + 5)[1]; p.w = v; });
  const A = []; for (const d of [-1, 1]) for (let i = -3; i <= 3; i++) { const p = { x: fx + d * 34 + i * 7.6, y: Y - 20 + i * i * 2.6, i: A.length }; ort(p); A.push(p); }
  const mund = { x: fx, y: my }, luecke = { x: fx, y: my + 10 }; ort(mund); ort(luecke);
  const G0 = { P, A, k, mund, luecke, step: st * k }; gesichter.set(ch, G0); return G0;
}
/** Kleines Lächeln mit geschlossener weißer Zahnreihe, in der Mitte die Lücke. Einheiten: Gesichtspunkte. da: 0..1 Lücke besetzt */
function mund(c, t, da) {
  const oben = [], unten = []; for (let m = -1; m <= 1.001; m += 0.08) { oben.push([m * MU.b, MU.oben(m)]); unten.unshift([m * MU.b, MU.unten(m)]); }
  const p = poly([...oben, ...unten]), zahn = poly([...oben, ...oben.map(([x, y]) => [x, y + 27 - 6 * (x / MU.b) ** 2]).reverse()]);
  shape(c, p, "#a83a58", null);
  inside(c, p, () => {
    shape(c, ell(0, 33, 20, 12), "#ff97a4", null); shape(c, zahn, "#fffdf4", "#e9a58c", 1.6);
    c.beginPath(); for (const x of [-30, -17, 17, 30]) { c.moveTo(x, -10); c.lineTo(x * 0.97, 24); } strich(c, 1.3, "#f0cfae");
  });
  shape(c, p, null, "#ffb648", 5); shape(c, p, null, "#ffe9a0", 2);
  const pu = 1 + 0.05 * Math.sin(t * 13); at(c, 0, 11, 0, 1.12 * pu, () => {
    glow(c, 0, 0, 24, "255,206,90", 0.55); for (const [w, col] of [[6.6, "#1c2f7a"], [4.2, "#ffc21f"]]) { if (w < 5) { c.setLineDash([4.6, 3.6]); c.lineCap = "butt"; } for (const p of WURM) { c.beginPath(); p(c); strich(c, w, col); } } c.setLineDash([]); c.lineCap = "round";
    for (const p of WURM) shape(c, p, da > 0.5 ? "#ffe88a" : "#1c2f7a", null);
  });
}
const LANDE = 1.42;
const tor = {
  name: "Eins fehlt noch", satz: "Glühwürmchen malen das Gesicht des Schützen, nur eines kommt zu spät.",
  momente: [0.25, 0.74, 1.22],
  probe: { pos: [270, 640] },
  szene: {
    dur: K.ENDE, still: 1.24, react: { opp: ["nfgZahn", 0.55] },
    reaktionen: {
      nfgZahn: (p, r, k, e) => { // streckt den Schuh hoch: „hier ist noch eins“
        const q = smooth((k - 0.1) / 0.25) * e, zum = p.x < W / 2 ? -1 : 1; p.dir = zum; p.lgS = 0; p.lgD = q;
        return { mood: q > 0.5 ? "happy" : "", dir: zum, rot: -zum * 0.16 * q, dy: -4 * q };
      },
    },
    back(c, s) {
      const t = s.t, k = smooth(t / 0.25) * aus(s, 0.1), g = gesicht(s.ch);
      feld(c, s, () => {
        const y0 = mix(-372, -1100, smooth((t - 0.86) / 0.14)); c.globalAlpha *= k; c.fillStyle = lin(c, y0, 90, [[0, "rgba(12,22,72,0)"], [0.12, "rgba(12,22,72,.86)"], [0.7, "rgba(14,28,84,.8)"], [1, "rgba(14,28,84,.45)"]]); c.fillRect(-1200, y0, 4200, 1500);
        const a0 = c.globalAlpha, voll = smooth((t - 0.85) / 0.2), { gx, gy, gr } = ortTor(s), blitz = t > LANDE ? Math.sin(clamp((t - LANDE) / 0.14, 0, 1) * Math.PI) : 0;
        if (voll > 0) glow(c, gx, gy - 230 * gr, (520 + 160 * blitz) * gr, "255,190,100", (0.4 + 0.45 * blitz) * voll);
        // Tulpen schlafen im Gras, beim Schlussmoment klappen sie als Applaus auf
        const tu = back((t - 0.92) / 0.16), auf = back((t - LANDE) / 0.1);
        if (t > 0.92) [[1070, 128, -9, "#6a63c4"], [985, 160, 5, "#5a74d8"], [900, 122, 10, "#7a5cba"], [1240, 104, -8, "#5a74d8"]].forEach(([x, h, n, col]) => at(c, x / s.gr, 6, 0, Math.max(0.01, tu), () => tulpe(c, h, n + Math.sin(t * 5 + x) * 3, col, 5, t > LANDE ? auf : 0)));
        halme(c, -500, 2400, 8, 12, 34, 200, 4, "#1f6a78");   // Halme, aus denen sie aufsteigen
        for (let i = 0; i < g.P.length; i++) {
          const p = g.P[i], q = clamp((t - p.t) / 0.26, 0, 1); if (q <= 0) continue; const e = eo(q), sx = (p.v - 0.5) * 600, bo = Math.sin(e * Math.PI) * 60 * (p.v > 0.5 ? 1 : -1);
          const lose = q < 0.9, x = gx + mix(sx, p.x * gr, e) + bo, y = mix(10, gy + p.y * gr, e) - Math.sin(e * Math.PI) * p.w * 40, fl = 1 + 0.1 * Math.sin(t * 9 + i * 2.1) + 0.35 * blitz;
          c.fillStyle = lose ? "#ffe48c" : p.col; c.beginPath(); c.arc(x, y, g.step * gr * (lose ? (i % 5 ? 0.42 : 0.7) : p.kontur ? 0.4 : 0.46) * fl, 0, TAU); c.fill();
        }
        at(c, gx, gy, 0, gr, () => {
          for (const p of g.A) { const w = Math.max(0.01, back((t - 0.84 - (p.i % 7) * 0.02) / 0.14)); if (t < 0.84) continue; glow(c, p.x, p.y, 24 * w, "255,214,120", 0.7); shape(c, ell(p.x, p.y, 5 * g.k * w), "#ffb52e", "#fff0b0", 2.5); }
          const mz = back((t - 0.9) / 0.16); if (t > 0.9) at(c, g.mund.x, g.mund.y, 0, Math.max(0.01, mz) * g.k, () => mund(c, t, smooth((t - LANDE + 0.02) / 0.04)));
          if (blitz > 0) { c.globalAlpha = a0 * blitz * 0.25; glow(c, 0, -GH * 0.45, GH * 0.62, "255,250,215", 1); }
        });
        c.globalAlpha = a0;
        // Das erste knipst sich über dem Tor an und fliegt voran
        const v = smooth((t - 0.3) / 0.36), an = back((t - 0.06) / 0.14); if (v < 1) at(c, mix(46, gx, v), mix(-268, -250, v) - Math.sin(v * Math.PI) * 30 + Math.sin(t * 8) * 4, 0, Math.max(0.01, an) * mix(2, 0.4, v), () => { glow(c, -10, 0, 130, "255,214,110", 0.8); gluehwurm(c, { t }); });
      });
    },
    front(c, s) { // der Nachzügler mit Schlafmütze: frei zwischen Schuh und Gesicht, sein Weg führt in die Lücke
      const t = s.t, q = smooth((t - 0.92) / 0.16) * aus(s, 0.1), px = s.pos[1 - s.i]; if (q <= 0 || px === undefined) return;
      const g = gesicht(s.ch), { gx, gy, gr } = ortTor(s), z = welt(s, gx + g.luecke.x * gr, gy + g.luecke.y * gr), seite = px < W / 2 ? -1 : 1, zu = Math.sign(z.x - px) || 1;
      const a = [px + seite * 84, 440 + Math.sin(t * 7) * 4], m = [Math.max(a[0], z.x) + 70 * zu, mix(a[1], z.y, 0.45)], ort = u => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m[0] + u * u * z.x, (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m[1] + u * u * z.y];
      const f = smooth((t - 1.25) / (LANDE - 1.25)), [x, y] = ort(f); c.save(); c.globalAlpha *= q;
      if (f < 0.9) punkte(c, u => ort(mix(Math.max(0.34, f), 0.84, u)), 4, t, 7);
      at(c, x, y, 0, mix(2, 0.85, f) * q, () => gluehwurm(c, { t, muetze: true, muede: true }));
      c.restore();
    },
  },
};
/** Der Schwarm sammelt sich links in der freien Fläche, weg von Band und Gegner, dann steigt er als Gesicht über den Gegner in den Nachthimmel. 0,0 = Fuß der Torlinie */
function ortTor(s) { const e = smooth((s.t - 0.84) / 0.24), w = 1 / s.gr; return { gx: mix(1010, 620, e) * w, gy: mix(-60, -322, e) * w, gr: mix(0.7, 1, e) * w }; }

// ---------- 7. Startseite ----------
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round"; const LX = 1046, LYs = 262, R0 = 108, SX = 246, SY = 366, MX = LX - 128, MY = LYs + 14;
  c.fillStyle = lin(c, 0, 720, [[0, "#0f1a52"], [0.45, "#1f4490"], [0.8, "#2f7f9f"], [1, "#2a6d86"]]); c.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 26; i++) { const [u, v] = streu(i + 2); c.fillStyle = `rgba(214,251,232,${0.4 + 0.4 * v})`; c.beginPath(); c.arc(u * 1280, v * 210, 1.3 + v * 1.6, 0, TAU); c.fill(); }
  glow(c, LX, LYs, 900, LICHT, 0.75); glow(c, 330, 330, 520, "143,232,194", 0.42);
  // Hecke als Leinwand für den Schatten
  const hecke = q => { q.moveTo(-40, 760); q.lineTo(-40, 170); q.quadraticCurveTo(10, 96, 80, 112); q.quadraticCurveTo(150, 58, 236, 92); q.quadraticCurveTo(330, 48, 410, 112); q.quadraticCurveTo(500, 96, 536, 178); q.quadraticCurveTo(640, 170, 660, 260); q.quadraticCurveTo(760, 250, 800, 330); q.quadraticCurveTo(900, 300, 980, 350); q.quadraticCurveTo(1080, 290, 1160, 340); q.quadraticCurveTo(1240, 290, 1320, 330); q.lineTo(1320, 760); q.closePath(); };
  shape(c, hecke, linX(c, 0, 1280, [[0, "#3f9d9f"], [0.45, "#68c4a9"], [0.72, "#86cfa4"], [1, "#3f9d9f"]]), INK, 6);
  const r = rng(4); c.beginPath(); for (let i = 0; i < 60; i++) { const x = r(0, 1280), y = r(200, 560); c.moveTo(x - 12, y); c.quadraticCurveTo(x, y + 12, x + 12, y); } strich(c, 4, "rgba(32,104,122,.28)");
  // Ein Lichtkegel: von der Laterne an der kleinen Motte vorbei auf die Hecke, dort ihr Riesenschatten mit Schlafmütze
  const atm = 1 + 0.012 * Math.sin(t * 1.6);
  c.beginPath(); c.moveTo(LX, LYs); c.lineTo(SX + 40, SY - 270); c.ellipse(SX, SY, 268, 272, 0, -Math.PI / 2 + 0.15, Math.PI / 2, false); c.closePath(); c.fillStyle = linX(c, SX, LX, [[0, "rgba(255,232,160,.3)"], [0.5, "rgba(255,226,150,.42)"], [1, "rgba(255,240,190,.95)"]]); c.fill();
  inside(c, hecke, () => {
    c.beginPath(); c.ellipse(SX, SY, 272, 274, 0, 0, TAU); c.fillStyle = "#f4eeb0"; c.fill(); strich(c, 16, "rgba(255,250,214,.45)");
    at(c, SX - 18, SY + 36, -0.1, 4.1 * atm, () => schattenmotte(c, "#2a549c", "#7fb0b4", { schlaf: true, muetze: true }));
  });
  // Tulpen und Gebüsch
  for (const [x, y, hh, n, col] of [[1088, 570, 130, -12, "#6a63c4"], [1158, 580, 172, -14, "#5a74d8"], [1230, 570, 140, -18, "#7a5cba"]]) { c.save(); c.translate(x, y); tulpe(c, hh, n + Math.sin(t + x) * 3, col, 5); c.restore(); }
  shape(c, q => { q.moveTo(-30, 760); q.lineTo(-30, 560); q.quadraticCurveTo(40, 510, 110, 556); q.quadraticCurveTo(190, 520, 250, 580); q.quadraticCurveTo(330, 560, 370, 630); q.lineTo(420, 760); q.closePath(); }, "#22438c", INK, 6); shape(c, q => { q.moveTo(860, 760); q.quadraticCurveTo(880, 620, 960, 610); q.quadraticCurveTo(1010, 540, 1090, 572); q.quadraticCurveTo(1170, 520, 1240, 570); q.quadraticCurveTo(1290, 550, 1310, 580); q.lineTo(1310, 760); q.closePath(); }, "#22438c", INK, 6);
  const zu = (t % 4) > 3.8; if (!zu) { augen(c, 124, 622, 11, -0.5); augen(c, 1168, 622, 11, -2); augen(c, 1060, 660, 8, -1.6); augen(c, 262, 664, 8, -0.5); }
  // Bühne: geöffnete Mondblüte
  rohr(c, q => { q.moveTo(640, 760); q.quadraticCurveTo(650, 680, 640, 600); }, 26, BLATT); at(c, 560, 640, 2.9, 1, () => herzblatt(c, 120, "#2b7f86", 6)); at(c, 720, 640, 0.24, 1, () => herzblatt(c, 120, "#2b7f86", 6));
  shape(c, q => { q.moveTo(400, 552); q.quadraticCurveTo(560, 620, 600, 668); q.lineTo(680, 668); q.quadraticCurveTo(720, 620, 880, 552); }, lin(c, 550, 670, [[0, "#c9ecd6"], [1, "#6cc9aa"]]), INK, 6);
  at(c, 640, 558, 0, 1, () => mondbluete(c, 268, 7, 0.31, 0, 0.27));
  glow(c, 640, 560, 260, LICHT, 0.5, 0.3);
  drawHead(c, "weltkopf", 640, 408, 106, { dir: 1, mood: "happy", look: 5.6, t }); K.drawWornShoe(c, "weltschuh", 636, 408 + 106 * 1.33, 42, 1, "#ff6b1a", 0, t);
  // Laterne mit schlafender Motte
  c.beginPath(); c.moveTo(LX + 6, -10); c.lineTo(LX, LYs - 92); strich(c, 11, INK); strich(c, 5, MINT_D);
  at(c, LX, LYs, 0, 1, () => laterne(c, R0, 1, { lw: 6 })); at(c, MX, MY, -0.1, 1.25 * atm, () => motte(c, { schlaf: true, muetze: true, lw: 4.5 }));
  // Ballknospe auf einem Blatt, daneben ein Glühwürmchen
  rohr(c, q => { q.moveTo(1000, 760); q.quadraticCurveTo(960, 660, 900, 560); }, 14, BLATT); at(c, 962, 566, 3.2, 1, () => herzblatt(c, 92, "#37a08e", 6), 0.5); h.ball(896, 514, 46);
  at(c, 1150, 402 + Math.sin(t * 2) * 8, 0, -1.05, () => gluehwurm(c, { t }), 1.05);
}

export default {
  name: "Nachtfaltergarten", satz: "Alles mit Flügeln will nachts zum Licht, und der Ball will auch.", zeit: 2,
  arena, hinten, vorn, ganzvorn,
  lage: t => { const b = ballOrt(t), r = { "1": [WERFER, LAT[2]], "-1": [LAT[0], W - WERFER] }[b.d]; return { p: [{ x: r[0], dir: 1, mood: b.d > 0 ? "happy" : "" }, { x: r[1], dir: -1 }], b: { x: b.x, y: b.y, a: t * 5, r: 36, alpha: 1 - b.drin } }; },
  kopf: { name: "Luna", char: { skin: "#fff1d8", hair: "#ffcf4a", acc: "#8fe8c2" }, stil: luna, superName: "Mottenlicht", superSatz: "Am Tor geht eine Laterne an, der Ball flattert hin. Ein Kopfball löscht sie.", superFarbe: "#ffae5e" },
  schuh, ball, rahmen, tor, knopf: "#ffcf4a", start,
};
