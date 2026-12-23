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
  c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.05, -0.55, -0.02, -1.08);
  for (const [y, b] of [[-0.2, 0.12], [-0.39, 0.19], [-0.58, 0.22], [-0.77, 0.18], [-0.94, 0.1]]) { c.moveTo(-b, y - b * 0.8); c.quadraticCurveTo(-b * 0.3, y - b * 0.55, 0.02, y); c.quadraticCurveTo(b * 0.4, y - b * 0.55, b, y - b * 0.8); }
  if (weiss) { strich(c, 0.1 + lw * 4.2, "#fff"); return; }
  strich(c, 0.09 + lw * 1.7, INK); strich(c, 0.095, "#f2a92a"); c.save(); c.translate(-0.012, -0.016); strich(c, 0.05, "#ffe27a"); c.restore();
}
/** Flügelpaarhälfte nach rechts, Einheiten = Kopfradius. boese: Augenfleck schaut streng */
function fluegel(c, lw, weiss, boese) {
  const unten = q => { q.moveTo(0.55, 0.05); q.bezierCurveTo(1.0, -0.1, 1.7, 0.0, 1.7, 0.42); q.bezierCurveTo(1.7, 0.66, 1.42, 0.78, 1.5, 1.02); q.bezierCurveTo(1.54, 1.18, 1.72, 1.18, 1.76, 1.36); q.bezierCurveTo(1.5, 1.42, 1.28, 1.26, 1.2, 1.02); q.bezierCurveTo(1.12, 0.84, 0.86, 0.8, 0.55, 0.5); q.closePath(); };
  const oben = q => { q.moveTo(0.5, -0.3); q.bezierCurveTo(0.8, -0.95, 1.35, -1.25, 1.94, -1.14); q.bezierCurveTo(2.05, -1.09, 2.02, -0.96, 1.94, -0.84); q.bezierCurveTo(1.76, -0.5, 1.92, -0.2, 1.64, 0.12); q.bezierCurveTo(1.36, 0.4, 0.9, 0.32, 0.55, 0.3); q.closePath(); };
  if (weiss) { for (const p of [unten, oben]) { c.beginPath(); p(c); strich(c, lw * 2.8, "#fff"); } return; }
  shape(c, unten, lin(c, 0, 1.4, [[0, "#3fa389"], [0.5, "#66cfae"], [1, "#b8f5dc"]]), null); inside(c, unten, () => { c.beginPath(); for (const [x, y] of [[1.66, 0.3], [1.5, 0.7], [1.64, 1.32]]) { c.moveTo(0.6, 0.2); c.quadraticCurveTo(1.15, 0.3, x, y); } strich(c, 0.035, "#2f8a76"); shape(c, ell(1.32, 0.46, 0.13, 0.12), "#ffe9b0", "#2f8a76", 0.05); shape(c, ell(1.32, 0.46, 0.05), INK, null); }); kante(c, unten, 0.9, 0.2, 0.06, "#d6fbe8"); shape(c, unten, null, INK, lw);
  shape(c, oben, linX(c, 0.5, 2, [[0, "#5cc3a2"], [0.45, "#86e6bf"], [1, "#b4f7dc"]]), null);
  inside(c, oben, () => {
    // Saum: helle Halbmonde am Außenrand, dunkle Vorderkante
    c.beginPath(); c.moveTo(1.94, -0.9); c.bezierCurveTo(1.76, -0.5, 1.92, -0.2, 1.64, 0.12); c.bezierCurveTo(1.36, 0.4, 0.9, 0.32, 0.55, 0.3); strich(c, 0.17, "#4fb598"); for (const [x, y] of [[1.83, -0.62], [1.79, -0.38], [1.77, -0.14], [1.63, 0.08], [1.42, 0.22], [1.17, 0.28]]) shape(c, ell(x, y, 0.05), "#fffbe6", null);
    c.beginPath(); for (const [x, y] of [[1.72, -0.02], [1.32, 0.3], [1.84, -0.66], [0.98, 0.3]]) { c.moveTo(0.58, -0.08); c.quadraticCurveTo(1.05, -0.16, x, y); } strich(c, 0.034, "#3f9f88");
    c.beginPath(); c.moveTo(0.5, -0.32); c.bezierCurveTo(0.8, -0.95, 1.35, -1.25, 1.97, -1.14); strich(c, 0.25, TINTE_H); c.beginPath(); c.moveTo(0.5, -0.32); c.bezierCurveTo(0.8, -0.82, 1.35, -1.09, 1.9, -0.98); strich(c, 0.05, MINT_H);
  });
  shape(c, oben, null, INK, lw);
  const fx = 1.38, fy = -0.45, fr = boese ? 0.29 : 0.22;
  shape(c, ell(fx, fy, fr * 1.32, fr * 1.26), "#fffbe6", INK, lw * 0.55); shape(c, ell(fx, fy, fr * 1.02, fr * 0.97), boese ? "#ffd23f" : "#ffb93c", INK, lw * 0.5); shape(c, ell(fx - (boese ? 0.07 : 0), fy + (boese ? 0.05 : 0), fr * 0.56), INK, null); shape(c, ell(fx + 0.04, fy - 0.06, fr * 0.2), "#fff", null);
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
/** Papierlaterne, Mitte 0,0, Radius r; an 0..1; o.z: Richtung zum Mond (Kantenlicht, wenn sie aus ist) */
function laterne(c, r, an, o = {}) {
  const L = o.lw || 6, p = ell(0, 0, r, r * 0.86), z = o.z || [-0.5, -0.8], rippen = [-0.74, -0.5, -0.25, 0, 0.25, 0.5, 0.74], hx = k => r * Math.sqrt(1 - k * k);
  if (an > 0.02 && !o.ohneGlanz) { glow(c, 0, 0, r * 3.1, LICHT, 0.7 * an); glow(c, 0, 0, r * 1.75, "255,232,170", 0.85 * an); }
  shape(c, p, "#40599c", INK, L);
  inside(c, p, () => {
    c.fillStyle = lin(c, -r, r, [[0, "#6d8cd6"], [0.5, "#435fae"], [1, "#25367a"]]); c.fillRect(-r, -r, 2 * r, 2 * r); kante(c, p, -z[0], -z[1], r * 0.2, "rgba(10,18,74,.42)"); kante(c, p, z[0], z[1], r * 0.09, "rgba(178,240,232,.75)");
    if (an > 0.02) { const a = c.globalAlpha; c.globalAlpha = a * Math.min(1, an); const g = c.createRadialGradient(0, r * 0.12, r * 0.08, 0, 0, r * 1.05); for (const [q, col] of [[0, "#ffffff"], [0.22, "#fff7d2"], [0.5, "#ffdc92"], [0.82, "#ffa552"], [1, "#e56f38"]]) g.addColorStop(q, col); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.globalAlpha = a; }
    // Papierfalten: unter jeder Rippe ein Schatten, darüber ein heller Grat
    for (let i = 0; i < rippen.length; i++) { const k = rippen[i], b = hx(k), y = k * r * 0.86; c.beginPath(); c.moveTo(-b, y); c.quadraticCurveTo(0, y + r * 0.1, b, y); strich(c, r * 0.032, an > 0.5 ? "rgba(188,82,34,.62)" : "rgba(12,22,72,.62)"); c.save(); c.translate(0, r * 0.045); c.beginPath(); c.moveTo(-b, y); c.quadraticCurveTo(0, y + r * 0.1, b, y); strich(c, r * 0.03, an > 0.5 ? "rgba(255,250,214,.6)" : "rgba(166,196,255,.28)"); c.restore(); }
    c.save(); c.globalAlpha *= 0.55; c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-r * 0.5, -r * 0.42, r * 0.19, r * 0.08, -0.6, 0, TAU); c.fill(); c.beginPath(); c.arc(-r * 0.73, -r * 0.2, r * 0.045, 0, TAU); c.fill(); c.restore();
  });
  shape(c, p, null, INK, L);
  for (const y of [-0.9, 0.9]) { const k = box(-r * 0.38, y * r - r * 0.1, r * 0.76, r * 0.2, r * 0.08); shape(c, k, an > 0.5 ? "#b9582a" : TINTE_D, null); kante(c, k, 0, y < 0 ? -1 : -1, r * 0.055, an > 0.5 ? "#ffb868" : "#5d7ccc"); shape(c, k, null, INK, L * 0.85); }
  c.beginPath(); c.moveTo(0, r * 1); c.lineTo(0, r * 1.16); strich(c, L * 0.8, INK); const q0 = q => { q.moveTo(-r * 0.09, r * 1.16); q.lineTo(r * 0.09, r * 1.16); q.lineTo(r * 0.15, r * 1.5); q.lineTo(-r * 0.15, r * 1.5); q.closePath(); };
  shape(c, q0, an > 0.5 ? GOLD : MINT_D, null); inside(c, q0, () => { c.beginPath(); for (const x of [-0.05, 0.03]) { c.moveTo(x * r * 0.6, r * 1.2); c.lineTo(x * r * 1.6, r * 1.52); } strich(c, L * 0.4, an > 0.5 ? "#c9741c" : "#1f6a68"); }); shape(c, q0, null, INK, L * 0.7); shape(c, ell(0, r * 1.16, r * 0.07), an > 0.5 ? "#ff8f4a" : TINTE_H, INK, L * 0.6);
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
/** Schnecke mit Sonnenbrille, blickt nach links, Fuß bei 0,0. wa: wach, dann dreht sich ihr Haus wie eine Schallplatte; hell: Laternenlicht */
function schnecke(c, t, wa = 0, hell = 1) {
  const nick = Math.sin(t * Math.PI * 4) * 4 * wa, atm = Math.sin(t * Math.PI / 2) * 1.5, m = (a, b) => farbmix(a, b, Math.max(hell, wa * 0.7)), haut = m("#8fa6d8", "#ffd9a8");
  const leib = q => { q.moveTo(-74, -4 + nick); q.bezierCurveTo(-92, -12 + nick, -90, -48 + nick, -66, -50 + nick); q.bezierCurveTo(-44, -50 + nick, -44, -22, -24, -20); q.lineTo(50, -18); q.quadraticCurveTo(78, -8, 86, 0); q.lineTo(-66, 0); q.closePath(); };
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-64 + d * 7, -46 + nick); c.quadraticCurveTo(-64 + d * 12, -60 + nick, -62 + d * (18 + 5 * wa), -62 - 12 * wa + atm + nick); strich(c, 11, INK); strich(c, 5, haut); shape(c, ell(-62 + d * (18 + 5 * wa), -64 - 12 * wa + atm + nick, 5), haut, INK, 3.4); }
  shape(c, leib, haut, null); kante(c, leib, 0, 1, 8, m("#5a6cae", "#d99a72")); shape(c, leib, null, INK, 5);
  at(c, 14, -46, wa ? t * Math.PI * wa * 1.0 : 0, 1 + atm * 0.008, () => { const h = ell(0, 0, 43, 41); shape(c, h, m("#6a62c0", "#e8784a"), INK, 5); shape(c, ell(-8, -9, 28, 24), m("#8a84dc", "#f79a62"), null); c.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * 13.5, q = 3 + a * 2.45; c.lineTo(2 + Math.cos(a) * q, 2 + Math.sin(a) * q * 0.96); } strich(c, 5, INK); });
  c.save(); c.translate(0, -6 * wa + nick); shape(c, q => { q.roundRect(-94, -42, 24, 17, [3, 3, 10, 10]); q.roundRect(-67, -42, 24, 17, [3, 3, 10, 10]); }, INK, INK, 4); c.beginPath(); c.moveTo(-72, -39); c.lineTo(-66, -39); strich(c, 4, INK); c.beginPath(); c.moveTo(-90, -38); c.lineTo(-81, -30); c.moveTo(-63, -38); c.lineTo(-54, -30); strich(c, 3, wa > 0.4 ? "#ffd98a" : MINT); c.restore();
  if (wa > 0.4) shape(c, q => { q.moveTo(-80, -19 + nick); q.quadraticCurveTo(-70, -16 + nick, -60, -19 + nick); q.quadraticCurveTo(-70, -2 + nick, -80, -19 + nick); }, "#7a1f3b", INK, 2.6); else { c.beginPath(); c.moveTo(-77, -15 + nick); c.quadraticCurveTo(-70, -10 + nick, -63, -15 + nick); strich(c, 3, INK); }
}

// ---------- Licht: Kantenlicht, Eigenschatten, Farben je nach Lichtquelle ----------
/** Sichel an der Seite, die nach (ux, uy) schaut: Kantenlicht oder Eigenschatten, w breit */
const kante = (c, p, ux, uy, w, col) => inside(c, p, () => { c.beginPath(); c.rect(-4e3, -4e3, 8e3, 8e3); c.save(); c.translate(-ux * w, -uy * w); p(c); c.restore(); c.fillStyle = col; c.fill("evenodd"); });
/** Körper im Licht: Fläche, Eigenschatten, Kantenlicht, Kontur. z zeigt zum Licht */
function koerper(c, p, col, lw, z, w, hell, dunkel = "rgba(8,16,66,.36)") { shape(c, p, col, null); kante(c, p, -z[0], -z[1], w * 1.5, dunkel); kante(c, p, z[0], z[1], w * 0.75, hell); shape(c, p, null, INK, lw); }
const farbmix = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), [p, q] = [h(a), h(b)]; return "#" + p.map((v, i) => Math.round(mix(v, q[i], clamp(k, 0, 1))).toString(16).padStart(2, "0")).join(""); };

// ---------- 1. Arena ----------
const LAT = [M - 470, M, M + 470], LY = [18, -30, 18], LR = 92, MOND = [646, -2, 110];
/** Lichtquelle w: -1 Mond, sonst Nummer der Laterne */
const zu = (w, x, y) => { const [a, b] = w < 0 ? MOND : [LAT[w], LY[w]], l = Math.hypot(a - x, b - y) || 1; return [(a - x) / l, (b - y) / l]; };
const F = w => (kalt, warm) => (w < 0 ? kalt : warm), HELL = w => (w < 0 ? "rgba(160,238,226,.62)" : "rgba(255,214,138,.95)"), DUNKEL = w => (w < 0 ? "rgba(8,16,66,.4)" : "rgba(66,30,96,.34)");
/** Ablauf (4 s je Seite): Schuss, Bogen, eine Runde um die Laterne wie eine Motte, hinein, Lichttanz, unten wieder heraus, Kopfball, Vorlage für die andere Seite */
const TAKT = 4, EIN = 1.9, RAUS = 2.85, TREFF = 3.15, QUASTE = 150, BR = 32, START = [LAT[0] + 70, 575];
const takt = t => { const n = Math.floor(t / TAKT); return { d: n % 2 ? -1 : 1, f: t - n * TAKT }; };
const spiegel = (d, x) => M + (x - M) * d;
/** Kreisbahn um die rechte Laterne, räumlich gekippt: vorn unten herum, hinten oben zurück */
const kreis = (th, ro) => { const x = Math.cos(th) * 196 * ro; return [LAT[2] + x, LY[2] + 6 + Math.sin(th) * 72 * ro - x * 0.2]; };
const WEG = (() => {
  const P = [], th0 = 2.05, D = kreis(th0, 1.12), E = kreis(th0 - 0.06, 1.12), l = Math.hypot(E[0] - D[0], E[1] - D[1]), C = [D[0] - (E[0] - D[0]) / l * 420, D[1] - (E[1] - D[1]) / l * 420], B = [600, 250], A = START;
  for (let i = 0; i < 70; i++) { const u = i / 70, v = 1 - u, q = j => v * v * v * A[j] + 3 * v * v * u * B[j] + 3 * v * u * u * C[j] + u * u * u * D[j]; P.push([q(0), q(1), false]); }
  for (let i = 0; i <= 120; i++) { const u = i / 120, th = th0 - u * (TAU + 0.5); P.push([...kreis(th, mix(1.12, 0.94, u) * (1 - smooth((u - 0.8) / 0.2))), Math.sin(th) < 0]); }
  let s = 0; P.forEach((p, i) => { if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); p.push(s); }); return P;
})(), LANG = WEG[WEG.length - 1][3];
const strecke = f => { const u = clamp(f / EIN, 0, 1); return LANG * (u + 0.06 * Math.sin(TAU * u)); };
function ortS(s) { let i = 1; while (i < WEG.length - 1 && WEG[i][3] < s) i++; const a = WEG[i - 1], b = WEG[i], k = clamp((s - a[3]) / (b[3] - a[3] || 1), 0, 1); return [mix(a[0], b[0], k), mix(a[1], b[1], k), b[2]]; }
const TREFFY = G - 54 - 40 - 54 - BR + 8;   // Ball trifft den hochspringenden Kopf
/** Ball: ort, hinten (hinter der Laterne), drin 0..1 (verschluckt) */
function ballOrt(t) {
  const { d, f } = takt(t); let x, y, hinten = false, drin = 0;
  if (f < EIN) { [x, y, hinten] = ortS(strecke(f)); drin = smooth((f - EIN + 0.12) / 0.1); }
  else if (f < RAUS) { x = LAT[2]; y = LY[2]; drin = 1; }
  else if (f < TREFF) { const q = (f - RAUS) / (TREFF - RAUS); x = LAT[2]; y = mix(QUASTE - 20, TREFFY, q * 0.8 + q * q * 0.2); drin = 1 - smooth(q / 0.16); }
  else { const q = f - TREFF, T = TAKT - TREFF, g = 2300, v = ((START[1] - TREFFY) - g * T * T / 2) / T; x = mix(LAT[2], W - START[0], q / T); y = TREFFY + v * q + g * q * q / 2; }
  return { x: spiegel(d, x), y, d, f, hinten, drin };
}
/** Wie hell brennt Laterne i: kurz vor dem Wechsel flackert die nächste */
function an(t, i) { const { d, f } = takt(t), r = TAKT - f; if (i === 1 + d) return smooth(f / 0.3); if (i === 1 - d) return Math.max(t > TAKT ? 1 - smooth(f / 0.35) : 0, r < 0.8 ? 0.45 * Math.sin((0.8 - r) * 8) ** 2 : 0); return 0; }
/** Wohin alle schauen: zur Laterne, und schon zur nächsten, sobald sie flackert */
const licht0 = t => { const { d, f } = takt(t); return mix(LAT[1 + d], LAT[1 - d], smooth((f - TAKT + 0.7) / 0.35)); };
/** Der Garten wacht auf: die Welle läuft von der Laterne aus, danach schläft alles wieder ein */
const wach = (t, x) => { const { d, f } = takt(t); return smooth((f - EIN - Math.abs(x - LAT[1 + d]) / 2600) / 0.16) * (1 - smooth((f - 3.3) / 0.5)); };
/** Laternenlicht an der Stelle x, 0..1 */
const beschienen = (t, x) => Math.max(0, ...[0, 2].map(i => an(t, i) * (1 - smooth((Math.abs(x - LAT[i]) - 130) / 560))));

/** Rand aus Laubkuppen, unten bis zur Feldkante */
const kuppen = (R, [y, a, k, p], b, seed) => q => { const r = rng(seed), h = x => y - Math.abs(Math.sin(x / k + p)) * a - Math.abs(Math.sin(x / k * 2.7 + p)) * a * 0.3; q.moveTo(R.x0 - 60, FT + 10); let x = R.x0 - 60; q.lineTo(x, h(x)); while (x < R.x1 + 60) { const dx = r(0.7, 1.35) * b; q.quadraticCurveTo(x + dx / 2, h(x + dx / 2) - dx * 0.62, x + dx, h(x + dx)); x += dx; } q.lineTo(x, FT + 10); q.closePath(); };
function pusteblume(b, x, y, r, w, kalt, warm) { // riesig: wir sind im Garten so klein wie ein Käfer
  const f = F(w), col = f(kalt, warm); b.beginPath(); b.moveTo(x + r * 0.2, FT); b.quadraticCurveTo(x - r * 0.25, mix(y, FT, 0.5), x, y); strich(b, r * 0.13, col);
  glow(b, x, y, r * 1.5, f("150,225,235", "255,214,140"), 0.34); b.beginPath(); for (let k = 0; k < 30; k++) { const a = k * TAU / 30 + 0.05, l = r * (k % 2 ? 1 : 0.78), X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; b.moveTo(x, y); b.lineTo(X, Y); for (const e of [-0.7, 0, 0.7]) { b.moveTo(X, Y); b.lineTo(X + Math.cos(a + e) * r * 0.17, Y + Math.sin(a + e) * r * 0.17); } } strich(b, 2.2, f("rgba(178,236,240,.6)", "rgba(255,232,180,.8)")); shape(b, ell(x, y, r * 0.14), col, null);
}
/** Ganze Kulisse im Licht von w: einmal im Mondlicht (Hintergrund), einmal je Laterne (Ebene darüber) */
function kulisse(b, R, w) {
  const f = F(w), br = R.x1 - R.x0, [lx, ly] = w < 0 ? MOND : [LAT[w], LY[w]];
  b.lineJoin = b.lineCap = "round";
  b.fillStyle = lin(b, R.y0, FT, f([[0, "#0b1246"], [0.4, "#16307f"], [0.72, "#215f97"], [1, "#3fa3a6"]], [[0, "#2a2c74"], [0.45, "#56539a"], [0.75, "#a37a93"], [1, "#e0a27c"]])); b.fillRect(R.x0, R.y0, br, FT - R.y0 + 10);
  // Milchstraße und Sterne
  b.save(); b.translate(1180, -120); b.rotate(-0.34); for (const [y, h, a] of [[0, 150, 0.2], [14, 70, 0.22], [-22, 34, 0.2]]) glow(b, 0, y, 900, "150,205,255", a, h / 900); b.restore();
  const r = rng(11); for (let i = 0; i < 170; i++) { const u = r(), band = i % 2, x = r(R.x0, R.x1), y = band ? -120 - (x - 1180) * 0.35 + (r() - 0.5) * 110 : r(R.y0, 90); if (y > 110 || Math.hypot(x - MOND[0], y - MOND[1]) < 130) continue; b.fillStyle = `rgba(222,246,255,${0.3 + 0.6 * u})`; b.beginPath(); b.arc(x, y, band ? 0.8 + u * 1.4 : 1.2 + u * 2.2, 0, TAU); b.fill(); }
  // Mondhof; Ferne in vier Stufen, je weiter weg, desto heller
  if (w < 0) { glow(b, MOND[0], MOND[1], 470, "120,214,220", 0.5); glow(b, MOND[0], MOND[1], 210, "190,248,236", 0.6); }
  mond(b);
  const rand = (a, rad) => { const g = b.createRadialGradient(lx, ly, 60, lx, ly, rad), c0 = w < 0 ? "176,246,232" : "255,214,140"; g.addColorStop(0, `rgba(${c0},${a})`); g.addColorStop(1, `rgba(${c0},0)`); return g; };
  const stufe = (hu, bu, seed, k1, w1, br1, a, k2 = shade(k1, -0.2), w2 = shade(w1, -0.2)) => { const p = kuppen(R, hu, bu, seed); shape(b, p, lin(b, hu[0] - hu[1], FT, f([[0, k1], [1, k2]], [[0, w1], [1, w2]])), null); kante(b, p, 0, -1, br1, rand(a, 760)); };
  stufe([170, 118, 210, 0.75], 52, 3, "#2f74a8", "#a887a6", 5, 0.75, "#3f98ac", "#d3a08e"); glow(b, 881, 300, 900, f("120,220,220", "255,190,130"), 0.28, 0.12);
  pusteblume(b, 1062, 178, 60, w, "#4c93b8", "#e8c59a"); pusteblume(b, 1004, 226, 34, w, "#4c93b8", "#e8c59a"); pusteblume(b, 1236, 200, 44, w, "#4c93b8", "#e8c59a");
  stufe([236, 72, 128, 2.1], 40, 5, "#235a92", "#8a6f95", 5, 0.8, "#2a7597", "#b98a86");
  // Teich mit Mondstraße
  const teich = q => q.ellipse(776, 300, 262, 34, 0, 0, TAU); shape(b, teich, linX(b, 508, 1044, f([[0, "#2f8fae"], [0.28, "#9be8e0"], [0.55, "#3f9db8"], [1, "#23658f"]], [[0, "#8a8aa8"], [0.4, "#e6b58e"], [1, "#ffd9a0"]])), INK, 5);
  inside(b, teich, () => { b.fillStyle = f("rgba(10,28,86,.4)", "rgba(96,48,92,.3)"); b.fillRect(500, 262, 560, 12); }); for (const [x, y, s] of [[724, 312, 1.1], [836, 292, 0.7], [930, 306, 1]]) { shape(b, q => { q.ellipse(x, y, 25 * s, 7.5 * s, 0, 0.35, TAU); q.lineTo(x, y); q.closePath(); }, f("#2f8f86", "#9fb46a"), INK, 3.5); }
  // Laubwände links und rechts vom Teich
  const wand = (x0, x1, y0, seed) => { const p = q => { const s = rng(seed); q.moveTo(x0, FT + 10); q.lineTo(x0, y0); let x = x0; while (x < x1) { const dx = s(42, 74), u = (x + dx - x0) / (x1 - x0), y = u => mix(y0, FT, Math.max(0, (seed % 2 ? u : 1 - u) - 0.55) / 0.45 * 0.9); q.quadraticCurveTo(x + dx / 2, y(u) - dx * 0.8, x + dx, y(Math.min(1, u))); x += dx; } q.lineTo(x, FT + 10); q.closePath(); };
    shape(b, p, lin(b, y0 - 30, FT, f([[0, "#1f5488"], [1, "#143a6c"]], [[0, "#8b7a78"], [1, "#6a5a70"]])), null); inside(b, p, () => { const s = rng(seed + 9); b.beginPath(); for (let i = 0; i < (x1 - x0) / 9; i++) { const x = s(x0, x1), y = s(y0 - 30, FT); b.moveTo(x - 13, y); b.quadraticCurveTo(x, y - 15, x + 13, y); } strich(b, 4, f("rgba(98,184,206,.3)", "rgba(255,206,140,.42)")); }); kante(b, p, ...zu(w, (x0 + x1) / 2, 240), 6, rand(1, 900)); shape(b, p, null, INK, 5); };
  wand(R.x0 - 40, 560, 262, 5); wand(980, R.x1 + 40, 268, 8);
  haus(b, 442, 326, 0.66, w);
  // Stiele und Blätter der großen Mondblüten
  const stiel = (pts, d = 17) => { const p = q => { q.moveTo(pts[0], pts[1]); q.bezierCurveTo(...pts.slice(2)); }; rohr(b, p, d, f(BLATT, "#6f8f5e")); b.save(); b.translate(zu(w, pts[0], 200)[0] * d * 0.27, 0); b.beginPath(); p(b); strich(b, d * 0.24, HELL(w)); b.restore(); };
  stiel([66, 342, 30, 250, 128, 200, 138, 90]); stiel([246, 340, 270, 290, 258, 260, 268, 232], 13); stiel([1702, 342, 1740, 250, 1636, 200, 1646, 80]); stiel([1494, 340, 1476, 300, 1488, 260, 1488, 240], 13);
  for (const [x, y, rot, g] of [[84, 262, -2.6, 64], [98, 284, -0.2, 72], [1690, 262, -0.4, 64], [1674, 290, 3.3, 72], [254, 306, -0.5, 34], [1488, 306, 3.6, 34]]) at(b, x, y, rot, 1, () => { const z = zu(w, x, y), co = Math.cos(-rot), si = Math.sin(-rot); blattH(b, g, w, [z[0] * co - z[1] * si, z[0] * si + z[1] * co]); });
  moos(b, R, w);
}
/** Herzblatt mit Knick: eine Hälfte im Schatten, Adern, Kantenlicht. Stiel bei 0,0, Spitze nach +x */
function blattH(c, r, w, z, L = 5) {
  const f = F(w), p = q => { q.moveTo(0, 0); q.bezierCurveTo(-r * 0.3, -r * 0.8, r * 0.7, -r * 0.8, r * 1.4, 0); q.bezierCurveTo(r * 0.7, r * 0.8, -r * 0.3, r * 0.8, 0, 0); }, s = z[1] < 0 ? 1 : -1;
  shape(c, p, f("#2b7f8c", "#86a862"), null); inside(c, p, () => { c.fillStyle = f("rgba(12,34,92,.42)", "rgba(74,48,96,.34)"); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.7, s * r * 0.1, r * 1.4, 0); c.lineTo(r * 1.4, s * r); c.lineTo(-r, s * r); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * 0.7, s * r * 0.1, r * 1.32, 0); for (const d of [-1, 1]) for (const x of [0.22, 0.52, 0.82]) { c.moveTo(r * x, s * r * 0.05); c.quadraticCurveTo(r * (x + 0.16), d * r * 0.16, r * (x + 0.24), d * r * (0.5 - x * 0.24)); } strich(c, L * 0.55, f("rgba(150,236,222,.5)", "rgba(255,232,166,.75)")); });
  kante(c, p, z[0], z[1], r * 0.08, HELL(w)); shape(c, p, null, INK, L);
}
/** Moosboden: ruhig in der Mitte, Polster und Klee zum Rand hin */
function moos(b, R, w) {
  const f = F(w), q = rng(21);
  K.boden(b, R, f("#64b8a6", "#f2e3a0"), f("#5bae9e", "#ead994"), null, "#0f2f52");
  const polster = (x, y, g, a) => { const p = s => { s.moveTo(x - g, y); for (let k = 0; k < 4; k++) s.quadraticCurveTo(x - g + (k + 0.5) * g / 2, y - g * [0.34, 0.6, 0.56, 0.3][k], x - g + (k + 1) * g / 2, y - (k < 3 ? g * 0.1 : 0)); s.quadraticCurveTo(x, y + g * 0.2, x - g, y); }; b.save(); b.globalAlpha = a; shape(b, p, f("#4c9f94", "#d8cf86"), null); kante(b, p, ...zu(w, x, y - 200), 4, f("rgba(178,244,226,.75)", "rgba(255,250,206,.95)")); b.restore(); };
  for (let i = 0; i < 34; i++) { const y = q(FT + 20, 706), x = at3(q(R.x0, R.x1), y), s = 0.5 + (y - FT) / 480, rx = q(40, 96) * s; b.fillStyle = i % 2 ? f("rgba(140,226,204,.2)", "rgba(255,248,204,.34)") : f("rgba(16,72,104,.16)", "rgba(196,150,82,.16)"); b.beginPath(); b.ellipse(x, y, rx, rx * 0.2, 0, 0, TAU); b.fill(); }
  for (let i = 0; i < 44; i++) { const y = q(FT + 24, 712), u = q(R.x0, R.x1), x = at3(u, y), s = 0.55 + (y - FT) / 520; polster(x, y, q(13, 27) * s, Math.abs(u - M) < 520 && y > 420 && y < 690 ? 0.45 : 0.95); }
  for (let i = 0; i < 16; i++) { const y = q(FT + 40, 706), x = at3(q(R.x0, R.x1), y), s = 0.6 + (y - FT) / 520; for (const a of [-2.3, -0.8, -1.57]) shape(b, ell(x + Math.cos(a) * 6 * s, y + Math.sin(a) * 4.4 * s, 5.4 * s, 3.8 * s), f("#8fe0c6", "#fff0b4"), null); }
  K.fieldLines(b, f("rgba(222,252,240,.66)", "rgba(255,255,240,.85)"), R);
  if (w < 0) { b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(10,24,84,.5)"], [1, "rgba(10,24,84,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90); b.fillStyle = linX(b, R.x0, R.x1, [[0, "rgba(12,24,84,.6)"], [0.2, "rgba(12,24,84,.12)"], [0.5, "rgba(12,24,84,.05)"], [0.8, "rgba(12,24,84,.12)"], [1, "rgba(12,24,84,.6)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); glow(b, MOND[0], 460, 420, "190,255,240", 0.26, 0.42); }
}
/** Nur dort sichtbar, wo das Licht der Laterne hinkommt: Hof um die Laterne und Lichtsee am Boden */
function maske(b, R, i) {
  const m = document.createElement("canvas"), cv = b.canvas; m.width = cv.width; m.height = cv.height; const x = m.getContext("2d"); x.setTransform(b.getTransform());
  glow3(x, LAT[i], LY[i] + 60, 760, 1); glow3(x, LAT[i], 610, 640, 0.42); b.save(); b.globalCompositeOperation = "destination-in"; b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(m, 0, 0); b.restore();
}
function glow3(c, x, y, r, sy) { c.save(); c.translate(x, y); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); for (const [o, a] of [[0, 0.96], [0.25, 0.86], [0.5, 0.5], [0.75, 0.17], [1, 0]]) g.addColorStop(o, `rgba(0,0,0,${a})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); }
const RX = { x0: -300, x1: W + 300, y0: -300, y1: 760 };
const warm = i => layer("nfg-warm-" + i, RX.x0, RX.y0, RX.x1, RX.y1, b => { kulisse(b, RX, i); maske(b, RX, i); });
/** Bewegliches Teil in zwei Lichtern: kalt gezeichnet, warm darüber geblendet (k) */
function teil(c, key, x0, y0, x1, y1, k, i, zeichne) { blit(c, layer(`nfg-${key}-k`, x0, y0, x1, y1, b => zeichne(b, -1))); if (k > 0.02) { c.save(); c.globalAlpha *= k; blit(c, layer(`nfg-${key}-${i}`, x0, y0, x1, y1, b => zeichne(b, i))); c.restore(); } }

/** Große Mondblüte: fünf einzelne Blätter mit Falten, warmem Schlund und Staubfäden */
function bluete(c, r, L, rot, w, z) {
  const f = F(w), p = q => { q.moveTo(0, 0); q.bezierCurveTo(r * 0.24, -r * 0.44, r * 0.5, -r * 0.78, r * 0.86, -r * 0.6); q.bezierCurveTo(r * 1.06, -r * 0.46, r * 0.96, -r * 0.2, r * 1.12, 0); q.bezierCurveTo(r * 0.96, r * 0.2, r * 1.06, r * 0.46, r * 0.86, r * 0.6); q.bezierCurveTo(r * 0.5, r * 0.78, r * 0.24, r * 0.44, 0, 0); };
  for (let k = 0; k < 5; k++) at(c, 0, 0, rot + (k + 0.5) * TAU / 5, 1, () => shape(c, q => { q.moveTo(r * 0.3, -r * 0.22); q.quadraticCurveTo(r * 0.9, -r * 0.2, r * 1.2, 0); q.quadraticCurveTo(r * 0.9, r * 0.2, r * 0.3, r * 0.22); q.closePath(); }, f("#1f6a80", "#7f9a5c"), INK, L));
  for (const k of [0, 2, 4, 1, 3]) { const a = rot + k * TAU / 5; at(c, 0, 0, a, 1, () => {
    const co = Math.cos(-a), si = Math.sin(-a), zl = [z[0] * co - z[1] * si, z[0] * si + z[1] * co], g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.1), oben = k === 1 || k === 3;
    for (const [o, col] of f([[0, "#f2c98a"], [0.24, "#eaf4ec"], [0.66, "#cfe8ee"], [0.9, "#a3d3e0"], [1, "#7fbdd0"]], [[0, "#ffb65c"], [0.24, "#fff2cc"], [0.66, "#fffaf0"], [0.9, "#ffe9cc"], [1, "#ffd2a0"]])) g.addColorStop(o, col);
    c.save(); c.shadowColor = "transparent"; shape(c, p, g, null); c.restore();
    inside(c, p, () => {
      if (!oben) for (const s of [-1, 1]) { const u = c.createLinearGradient(0, s * r * 0.62, 0, s * r * 0.26); u.addColorStop(0, f("rgba(26,52,132,.42)", "rgba(178,92,84,.36)")); u.addColorStop(1, "rgba(26,52,132,0)"); c.fillStyle = u; c.fillRect(0, s > 0 ? 0 : -r, r * 0.92, r); }
      c.beginPath(); for (const s of [-1, 1]) for (const e of [0.18, 0.36]) { c.moveTo(r * 0.22, s * r * e * 0.4); c.quadraticCurveTo(r * 0.6, s * r * e * 1.05, r * 0.88, s * r * e * 1.15); } strich(c, L * 0.42, f("rgba(74,134,178,.45)", "rgba(214,140,92,.4)"));
      c.fillStyle = f("rgba(98,200,184,.6)", "rgba(150,206,140,.6)"); c.beginPath(); c.moveTo(r * 0.1, -r * 0.09); c.quadraticCurveTo(r * 0.55, -r * 0.05, r * 1.08, 0); c.quadraticCurveTo(r * 0.55, r * 0.05, r * 0.1, r * 0.09); c.fill();
    });
    kante(c, p, -zl[0], -zl[1], r * 0.07, f("rgba(24,44,120,.3)", "rgba(190,96,80,.28)")); kante(c, p, zl[0], zl[1], r * 0.05, f("rgba(236,255,252,.85)", "#fffdf0")); shape(c, p, null, INK, L);
  }); }
  shape(c, ell(0, 0, r * 0.2), f("#8a5a3c", "#d9742c"), INK, L * 0.8); glow(c, 0, 0, r * 0.2, "255,196,90", 0.9);
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3, X = Math.cos(a) * r * 0.17, Y = Math.sin(a) * r * 0.17; c.beginPath(); c.moveTo(0, 0); c.lineTo(X, Y); strich(c, L * 1.5, INK); strich(c, L * 0.6, "#ffe9a8"); shape(c, ell(X, Y, r * 0.05), "#ffe08a", INK, L * 0.5); }
}
/** Leuchtpilz, Fuß 0,0, Höhe h, Hut r: Lamellen glimmen mintgrün */
function pilz(c, h, r, w, z, seed = 1) {
  const f = F(w), st = q => { q.moveTo(-r * 0.2, 4); q.quadraticCurveTo(-r * 0.1, -h * 0.5, -r * 0.15, -h); q.lineTo(r * 0.15, -h); q.quadraticCurveTo(r * 0.12, -h * 0.5, r * 0.26, 4); q.closePath(); };
  koerper(c, st, f("#a9d3de", "#ffe6c2"), 5, z, 7, HELL(w), DUNKEL(w));
  const la = q => q.ellipse(0, -h, r * 0.9, r * 0.24, 0, 0, TAU); shape(c, la, f("#8ff2d4", "#fff0b8"), INK, 5); inside(c, la, () => { c.beginPath(); for (let k = -6; k < 7; k++) { c.moveTo(k * r * 0.04, -h - r * 0.1); c.lineTo(k * r * 0.17, -h + r * 0.3); } strich(c, 2.6, f("#3f9ea0", "#d99a5a")); });
  const hut = q => { q.moveTo(-r, -h + r * 0.06); q.bezierCurveTo(-r * 1.02, -h - r * 0.62, -r * 0.46, -h - r * 0.96, 0, -h - r * 0.96); q.bezierCurveTo(r * 0.46, -h - r * 0.96, r * 1.02, -h - r * 0.62, r, -h + r * 0.06); q.quadraticCurveTo(0, -h - r * 0.28, -r, -h + r * 0.06); q.closePath(); };
  shape(c, hut, lin(c, -h - r, -h, f([["0", "#7b78dc"], [1, "#4a4aa8"]], [[0, "#ff9f68"], [1, "#d9654c"]])), null); inside(c, hut, () => { const s = rng(seed + 3); for (const [x, y, g] of [[-0.5, -0.36, 0.17], [0.02, -0.66, 0.15], [0.52, -0.44, 0.2], [0.06, -0.3, 0.1], [-0.84, -0.12, 0.1], [0.86, -0.1, 0.1]]) shape(c, ell(x * r, -h + y * r, g * r, g * r * 0.72, s(-0.3, 0.3)), f("#cfe9f4", "#fff3da"), null); });
  kante(c, hut, -z[0], -z[1], r * 0.16, DUNKEL(w)); kante(c, hut, z[0], z[1], r * 0.085, HELL(w)); shape(c, hut, null, INK, 5);
}
/** Kleine Schwärmer: flattern um die brennende Laterne und ziehen beim Wechsel alle hinüber */
function schwaermer(c, t, vorne) {
  const { d, f } = takt(t); for (let i = 0; i < 11; i++) {
    const [u, v] = streu(i + 2), e = smooth((f - 0.12 - u * 0.5) / 1.0), a = t * (1.5 + v * 0.7) * (i % 2 ? 1 : -1) + i * 2.4, ra = 120 + 70 * u + 24 * wach(t, 0), X = mix(LAT[1 - d], LAT[1 + d], e), hin = Math.sin(a) < 0; if (hin === vorne) continue;
    const x = X + Math.cos(a) * ra * 1.05, y = LY[0] + 6 + Math.sin(a) * ra * 0.5 - Math.cos(a) * ra * 0.2 - Math.sin(e * Math.PI) * (60 + 70 * v) + Math.sin(t * 7 + i) * 5, fl = 0.35 + 0.65 * Math.abs(Math.sin(t * 13 + i * 2)), g = (0.72 + v * 0.4) * (hin ? 0.85 : 1);
    at(c, x, y, Math.sin(a + 1) * 0.4, g, () => { for (const s of [-1, 1]) at(c, 0, 0, s * -0.2, s * fl, () => { shape(c, q => { q.moveTo(1, -2); q.bezierCurveTo(8, -18, 22, -18, 23, -10); q.bezierCurveTo(24, -2, 16, 3, 12, 4); q.bezierCurveTo(18, 12, 10, 16, 1, 4); q.closePath(); }, i % 3 ? (i % 3 > 1 ? "#ffe0ae" : MINT) : "#c3b4ff", INK, 3.4); }, 1); shape(c, ell(0, 0, 4.6, 8), CREME, INK, 3); });
  }
}
/** Gesicht aus Glühwürmchen auf dem Mond: schlafend verstreut, wach malen sie ein Lachen, eins kommt immer zu spät */
const MONDBILD = (() => { const P = []; for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) P.push([s * 38 + k * 13, -36 + k * k * 9]); for (let k = -4; k <= 4; k++) P.push([k * 12.5, 48 - k * k * 2.1]); return P; })();
function mondbild(c, t, zurueck = 0) {
  c.save(); c.globalAlpha *= 1 - smooth(zurueck / 0.5);
  MONDBILD.forEach(([x, y], i) => {
    const [u, v] = streu(i * 3 + 5), zu0 = i === 10 ? 0.42 : u * 0.26, { f } = takt(t), e = smooth((f - EIN - 0.1 - zu0) / 0.42) * (1 - smooth((f - 3.25 - v * 0.2) / 0.5));
    const X = mix(MOND[0] + (u - 0.5) * 640 + Math.sin(t * 0.785 * (1 + i % 2) + i) * 26, MOND[0] + x, e), Y = mix(150 + v * 160 + Math.cos(t * 0.785 * 2 + i * 2) * 16, MOND[1] + y, e) - Math.sin(e * Math.PI) * 26, puls = 0.65 + 0.35 * Math.sin(t * 3.14 + i * 1.7);
    glow(c, X, Y, mix(24, 22, e), "255,196,70", mix(0.9 * puls, 0.95, e)); shape(c, ell(X, Y, mix(3.4, 7, e)), e > 0.5 ? "#ffd23f" : "#fff3b4", e > 0.5 ? "#a4520e" : null, 3.4);
  });
  c.restore();
}
const mondform = ell(MOND[0], MOND[1], MOND[2]);
const mond = b => {
  const [x, y, r] = MOND, g = b.createRadialGradient(x - 30, y - 36, 10, x, y, r); g.addColorStop(0, "#f0fff6"); g.addColorStop(0.7, "#bfeee0"); g.addColorStop(1, "#8fd2d4"); shape(b, mondform, g, null);
  inside(b, mondform, () => { for (const [a, d, q] of [[-62, 26, 17], [60, -52, 15], [66, 22, 10], [-20, -70, 11], [-74, -28, 9], [4, 74, 13]]) { shape(b, ell(x + a, y + d, q, q * 0.86), "#9cd9d2", null); kante(b, ell(x + a, y + d, q, q * 0.86), -0.6, -0.8, 3.5, "#79bcc4"); } }); kante(b, mondform, -0.6, -0.7, 8, "rgba(255,255,255,.6)"); shape(b, mondform, null, INK, 5);
};
function haus(b, x, y, gr, w) { // schiefes Gartenhaus; das Fenster lebt in mid
  const f = F(w), z = zu(w, x, y - 80), h = HELL(w), D = DUNKEL(w);
  at(b, x, y, -0.02, gr, () => {
    koerper(b, box(56, -270, 32, 78, 4), f("#3f64ac", "#b98a8c"), 5, z, 7, h, D); koerper(b, box(49, -276, 46, 14, 4), f("#5a86d8", "#e0ac92"), 5, z, 4, h, D);
    const wand = box(-104, -140, 208, 146, 4); koerper(b, wand, f("#456bb4", "#d6a68e"), 6, z, 9, h, D); b.beginPath(); for (let k = -76; k < 100; k += 26) { b.moveTo(k, -126); b.lineTo(k, 2); } strich(b, 3, f("rgba(15,26,82,.35)", "rgba(110,52,72,.35)")); b.fillStyle = "rgba(10,18,70,.34)"; b.fillRect(-101, -130, 202, 15);
    const dach = poly([[-134, -128], [-82, -232], [78, -238], [132, -128]]); shape(b, dach, f("#2b4c9c", "#a86a70"), null);
    inside(b, dach, () => { b.beginPath(); for (let j = 0; j < 4; j++) for (let k = -6; k < 7; k++) { const px = k * 26 + (j % 2) * 13, py = -212 + j * 26; b.moveTo(px - 13, py); b.quadraticCurveTo(px, py + 18, px + 13, py); } strich(b, 3.5, f("#5a86dc", "#e2a084")); }); kante(b, dach, z[0], z[1], 9, h); shape(b, dach, null, INK, 6);
    shape(b, q => { q.moveTo(36, 4); q.lineTo(36, -66); q.quadraticCurveTo(60, -98, 84, -66); q.lineTo(84, 4); }, f("#1c2f70", "#6a3e5e"), INK, 5); shape(b, ell(74, -40, 4), GOLD, null); shape(b, box(28, 0, 66, 10, 4), f("#5a86d8", "#e0ac92"), INK, 4.5);
  });
}
/** Im Fenster: der Gärtner liest im Sessel; wird es laut, springt er auf und tanzt mit Schlafmütze */
function fenster(c, t) {
  const k = wach(t, 430); glow(c, 420, 278, 95, LICHT, 0.5 + 0.35 * k);
  at(c, 442, 326, -0.02, 0.66, () => {
    const p = box(-74, -114, 88, 82, 10); shape(c, p, lin(c, -114, -32, [[0, "#fff3c4"], [1, "#ffb765"]]), null);
    inside(c, p, () => {
      const hu = Math.abs(Math.sin(t * Math.PI * 2.5)) * 9 * k, wi = Math.sin(t * Math.PI * 2.5) * 0.24 * k, X = mix(-14, -30, k); c.fillStyle = "#c2673c"; if (k < 0.5) { c.beginPath(); c.roundRect(-10, -72, 30, 50, 9); c.fill(); }
      at(c, X, mix(-46, -58, k) - hu, wi, 1, () => { shape(c, ell(0, 34, 17, 26), "#8a3f3a", null); shape(c, ell(0, 0, 12.5), "#8a3f3a", null); at(c, 0, -8, -0.1, 0.58, () => muetze(c, 0.1, ["#8a3f3a", "#c2673c"])); if (k > 0.3) { c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 12, 18); c.lineTo(s * 26, -6 + s * wi * 40); } strich(c, 8, "#8a3f3a"); } else shape(c, box(-32, 10, 22, 15, 2), "#fff6dc", "#8a3f3a", 3); });
      c.fillStyle = "#e88b56"; c.beginPath(); c.moveTo(-74, -114); c.quadraticCurveTo(-52, -100, -74, -62); c.moveTo(14, -114); c.quadraticCurveTo(-8, -100, 14, -62); c.fill();
    });
    c.beginPath(); c.moveTo(-30, -112); c.lineTo(-30, -34); strich(c, 4.5, INK); shape(c, p, null, INK, 6); shape(c, box(-82, -38, 104, 12, 4), "#5a86d8", INK, 5);
  });
}
/** Augenpaare im Laub: schlafen als Bögen, wachen auf und schauen dem Ball nach */
function blicke(c, t, b) {
  for (const [x, y, q, ph] of [[338, 296, 7, 3], [560, 286, 8, 0], [1560, 306, 8, 1.3], [724, 268, 7, 2.1], [170, 312, 7, 4]]) {
    const k = Math.max(wach(t, x), 1 - smooth((Math.hypot(b.x - x, b.y - y) - 260) / 120)), zu1 = (t + ph) % 4 < 0.12;
    if (k < 0.35 || zu1) { c.beginPath(); for (const d of [-1, 1]) { c.moveTo(x + d * q * 1.25 - q * 0.8, y); c.quadraticCurveTo(x + d * q * 1.25, y + q * 0.9, x + d * q * 1.25 + q * 0.8, y); } strich(c, 3.6, "#cdeee6"); } else augen(c, x, y, q * (0.6 + 0.5 * k), Math.atan2(b.y - y, b.x - x));
  }
}
function lichtkegel(c, t) { // Kegel mit Staub und Lichtkreis unter der brennenden Laterne
  const { d, f } = takt(t), hell = an(t, 1 + d), x = LAT[1 + d], sw = pendel(t, 1 + d) * -420; if (hell <= 0) return;
  c.save(); c.globalAlpha *= hell; c.globalCompositeOperation = "screen";
  for (const [o, u, a] of [[66, 236, 0.3], [46, 176, 0.34], [26, 104, 0.3]]) { c.fillStyle = lin(c, 70, 640, [[0, `rgba(255,206,120,${a * 1.7})`], [0.6, `rgba(255,190,104,${a * 0.75})`], [1, `rgba(255,190,104,${a * 0.5})`]]); c.beginPath(); c.moveTo(x - o, 84); c.lineTo(x + o, 84); c.lineTo(x + u + sw, 630); c.ellipse(x + sw, 630, u, u * 0.22, 0, 0, Math.PI); c.closePath(); c.fill(); }
  c.globalCompositeOperation = "source-over"; const X = x + sw * 0.4, kr = ell(X, 632, 216, 50), g = c.createRadialGradient(X, 632, 10, X, 632, 216); g.addColorStop(0, "rgba(255,252,232,.98)"); g.addColorStop(0.62, "rgba(255,240,188,.92)"); g.addColorStop(1, "rgba(255,200,110,.8)");
  c.save(); c.translate(0, 632 * (1 - 0.232)); c.scale(1, 0.232); c.fillStyle = g; c.beginPath(); c.arc(X, 632, 216, 0, TAU); c.fill(); c.restore(); c.beginPath(); kr(c); strich(c, 11, "rgba(122,60,60,.32)"); strich(c, 6.5, "#ff9f45"); c.save(); c.translate(0, -2.5); c.beginPath(); c.ellipse(X, 632, 214, 49, 0, Math.PI * 1.04, Math.PI * 1.96); strich(c, 2.5, "#ffe9b0"); c.restore();
  for (let i = 0; i < 16; i++) { const [u, v] = streu(i + 1), q = (v + t * 0.125 * (1 + i % 2)) % 1, y = 130 + q * 460, b = 50 + (y - 84) * 0.26; c.fillStyle = `rgba(255,246,204,${0.75 * Math.sin(q * Math.PI)})`; c.beginPath(); c.arc(x + (u - 0.5) * 2 * b + Math.sin(t * Math.PI / 2 + i) * 10, y, 1.8 + u * 2.4, 0, TAU); c.fill(); }
  c.restore();
}
/** Umriss eines Kopfes als dunkle Fläche, für echte Schlagschatten */
const umrisse = new Map();
function umriss(ch) {
  if (umrisse.has(ch)) return umrisse.get(ch); const cv = document.createElement("canvas"); cv.width = cv.height = 500; const x = cv.getContext("2d"); x.lineJoin = x.lineCap = "round"; drawHead(x, ch, 250, 290, 100, { dir: 1, mood: "", look: 0, t: 1 });
  x.beginPath(); x.roundRect(190, 380, 120, 40, 18); x.fill(); x.globalCompositeOperation = "source-in"; x.fillStyle = "#0b1c58"; x.fillRect(0, 0, 500, 500); umrisse.set(ch, cv); return cv;
}
/** Schlagschatten der Spieler und des Balls, von der brennenden Laterne weg */
function schlagschatten(c, s, t, b) {
  const { d } = takt(t); for (const i of [1 + d, 1 - d]) {
    const k = an(t, i), lx = LAT[i]; if (k < 0.04) continue;
    for (const p of s.view.p) { const h = Math.max(0, G - p.y - 54), kx = clamp((p.x - lx) / 470, -1.5, 1.5), ky = 0.14 + 0.2 * Math.min(1, Math.abs(kx)); c.save(); c.globalAlpha *= 0.6 * k * (1 - 0.3 * Math.abs(kx) / 1.5); c.translate(p.x + kx * h, G + 2 - ky * h * 0.6); c.transform(1, 0, -kx, ky, 0, 0); c.scale(0.54 * (p.dir || 1), 0.54); c.drawImage(umriss(p.ch), -250, -420); c.restore(); }
    if (b.drin < 0.5) { const q = clamp((G - b.y) / (G - LY[i]), 0, 0.86), g = 1 / (1 - q * 0.75), X = b.x + (b.x - lx) * q * 0.9; c.save(); c.globalAlpha *= 0.34 * k * (1 - q) * (1 - b.drin); shape(c, ell(X, G + 4 - q * 90, BR * g, BR * 0.24 * g), "#0b1c58", null); c.restore(); }
  }
}
/** Der Ball in der Laterne: sein Blütenwirbel wird als Licht auf den ganzen Garten geworfen */
function lichttanz(c, t, boden) {
  const { d, f } = takt(t), k = smooth((f - EIN) / 0.18) * (1 - smooth((f - 3.0) / 0.45)); if (k <= 0) return; const x = LAT[1 + d], y = LY[1 + d], a = d * (f - EIN) * 1.7, w = 0.52;
  c.save(); c.globalAlpha *= k; c.globalCompositeOperation = "multiply"; c.fillStyle = "rgb(150,140,214)"; c.fillRect(-400, boden ? FT + 11 : -400, W + 800, boden ? 500 : FT + 411);
  const strahlen = (L, dy) => { for (let i = 0; i < 6; i++) { const q = i * TAU / 6, P = (r, v) => [Math.cos(v) * r, Math.sin(v) * r], col = i % 2 ? "143,255,214" : "255,206,120", g = c.createRadialGradient(0, 0, 60, 0, 0, L); g.addColorStop(0, `rgba(${col},${dy})`); g.addColorStop(0.55, `rgba(${col},${dy * 0.62})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(...P(L * 0.5, q - 0.42), ...P(L, q)); c.arc(0, 0, L, q, q + w); c.quadraticCurveTo(...P(L * 0.5, q + w - 0.42), 0, 0); c.fill(); } };
  c.globalCompositeOperation = "hard-light"; c.beginPath();
  if (boden) { c.rect(-400, FT + 11, W + 800, 500); c.clip(); c.translate(x, 632); c.scale(1, 0.27); c.rotate(a); strahlen(1500, 0.62); }
  else { c.rect(-400, -400, W + 800, FT + 411); mondform(c); c.clip("evenodd"); c.translate(x, y); c.rotate(a); strahlen(1500, 0.6); }
  c.restore();
}
/** Ausschlag der Laterne: kaum Wind, aber nach dem Verschlucken ordentlich Schwung */
function pendel(t, i) { const { d, f } = takt(t); let w = 0.016 * Math.sin(t * Math.PI / 2 * (i === 1 ? 1 : 2) + i * 2); if (i === 1 + d) { if (f > 1) w -= d * 0.05 * smooth((f - 1) / 0.7) * Math.sin((f - 1) * 5) * (1 - smooth((f - 3.4) / 0.6)); if (f > EIN) w += d * 0.13 * Math.sin((f - EIN) * 8) * Math.exp(-(f - EIN) * 1.3) * (1 - smooth((f - 3.4) / 0.6)); } return w; }
/** Der Weg, der noch kommt: unter der Quaste heraus auf den Kopf im Lichtkreis */
function weg(c, t) {
  const { d, f } = takt(t); if (f > RAUS) return; const x = LAT[1 + d]; c.save(); c.globalAlpha *= smooth((f - 0.3) / 0.3) * smooth((RAUS - f) / 0.12);
  for (let i = 0; i < 4; i++) { const y = 190 + ((i + (t * 1.25) % 1) / 4) * 204, k = Math.min(1, (y - 184) / 24, (402 - y) / 24); if (k > 0) shape(c, ell(x, y, 8 * k), "#fffbe6", INK, 4); }
  at(c, x, 428 + Math.sin(t * Math.PI * 2) * 5, 0, 0.95, () => shape(c, q => { q.moveTo(-34, -22); q.quadraticCurveTo(0, -11, 34, -22); q.quadraticCurveTo(17, 4, 0, 26); q.quadraticCurveTo(-17, 4, -34, -22); q.closePath(); }, "#fffbe6", INK, 6)); c.restore();
}
/** Goldene Schleppe des Balls; vorne: die Teile vor oder hinter der Laterne */
function schleppe(c, t, vorne) {
  const { d, f } = takt(t), sb = strecke(f), rest = f > EIN ? 1 - smooth((f - EIN) / 0.45) : 1; if (rest <= 0 || f < 0.03) return;
  const von = f > EIN - 0.2 ? LANG * smooth((f - EIN + 0.2) / 0.65) : 0, pt = WEG.filter(p => p[3] <= sb && p[3] >= von).map(p => [spiegel(d, p[0]), p[1], p[2]]); if (pt.length < 2) return; const e = ortS(sb); pt.push([spiegel(d, e[0]), e[1], e[2]]);
  c.save(); c.globalAlpha *= rest; c.lineCap = "round"; const x0 = spiegel(d, START[0]), x1 = spiegel(d, START[0] + 330);
  for (const [w, col, a] of [[44, "255,176,84", 0.26], [19, "255,158,62", 0.95], [8, "255,241,184", 1]]) { c.beginPath(); for (let i = 1; i < pt.length; i++) if (pt[i][2] !== vorne) { if (i === 1 || pt[i - 1][2] === vorne) c.moveTo(pt[i - 1][0], pt[i - 1][1]); c.lineTo(pt[i][0], pt[i][1]); } strich(c, w, linX(c, x0, x1, [[0, `rgba(${col},${a * 0.12})`], [1, `rgba(${col},${a})`]])); }
  if (vorne) for (let k = 0; k < 26; k++) { const [a, v] = streu(k + 1), s0 = a * LANG * 0.97; if (s0 > sb || s0 < von) continue; const [x, y] = ortS(s0), al = clamp((sb - s0) / 1500, 0, 1), g = (2.5 + v * 4) * (1 - 0.4 * al); shape(c, K.star(spiegel(d, x) + (v - 0.5) * 66, y + ((v * 7) % 1 - 0.4) * 50 + al * 50, g * 0.45, g * 1.5, 4), "#ffe9a0", null); }
  c.restore();
}
/** Zwei Motten jagen dem Ball nach, kreisen weiter und flattern zur nächsten Vorlage */
function jaeger(t, lag) {
  let { d, f } = takt(t); f -= lag; if (f < 0) { f += TAKT; d = -d; } let x, y, hin = false; const z0 = [START[0] + 30, START[1] - 150];
  if (f < EIN - 0.3) [x, y, hin] = ortS(strecke(f)); else { const th = 2.05 - ((f - 0.93) / 0.7) * TAU * 0.82 - 0.15; [x, y] = kreis(th, 1.02); hin = Math.sin(th) < 0; const a = ortS(strecke(Math.min(f, EIN))), k = smooth((f - EIN + 0.3) / 0.2); if (f < EIN - 0.1) { x = mix(a[0], x, k); y = mix(a[1], y, k); } }
  y -= 26; const hm = smooth((f - 2.9) / 1.05); if (hm > 0) { x = mix(x, W - z0[0], hm); y = mix(y, z0[1], hm) - Math.sin(hm * Math.PI) * 60; hin = hin && hm < 0.3; } const vm = 1 - smooth(f / 0.35); x = mix(x, z0[0], vm); y = mix(y, z0[1], vm);
  return [spiegel(d, x), y + Math.sin(t * Math.PI * 3 + lag * 9) * 6, hin, d];
}
function jaegerZeichnen(c, t, b, vorne) { for (const [lag, i] of [[0.3, 0], [0.56, 1]]) { const [x, y, hin] = jaeger(t, lag), [x2, y2] = jaeger(t + 0.03, lag); if (hin === vorne) continue; at(c, x, y, clamp((x2 - x) / 40, -0.45, 0.45), i ? 1.02 : 1.2, () => motte(c, { t, ph: i * 2, col: i ? "#c3b4ff" : MINT, blick: [Math.sign(b.x - x) || 1, clamp((b.y - y) / 120, -1, 1)], lw: 4.5 })); } }
const RANKE = c => { c.moveTo(-320, -176); c.quadraticCurveTo(LAT[0] * 0.5, -96, LAT[0], -86); c.quadraticCurveTo((LAT[0] + LAT[1]) / 2, -92, LAT[1], -134); c.quadraticCurveTo((LAT[1] + LAT[2]) / 2, -92, LAT[2], -86); c.quadraticCurveTo(LAT[2] + 200, -96, W + 320, -176); };
const ranke = c => blit(c, layer("nfg-ranke", -320, -200, W + 320, -60, b => { b.beginPath(); RANKE(b); strich(b, 13, INK); strich(b, 6.5, "#3b9c8c"); b.save(); b.translate(0, -1.6); b.beginPath(); RANKE(b); strich(b, 1.8, "#b6f4dc"); b.restore();
  for (const x of [-60, 60, 130, 250, 500, 560, 720, 800, 960, 1040, 1200, 1262, 1530, 1640, 1720, 1830]) { const y = -98 - Math.abs(((x - LAT[0] + 235) % 470) - 235) * 0.02 - (x < 200 || x > 1560 ? 20 : 0) - (x < 0 || x > 1700 ? 22 : 0); at(b, x, y, x % 3 ? 0.9 : 2.2, 1, () => blattH(b, 14, -1, [0, -1], 3.6)); } }));
const arena = {
  bg(b, R) { kulisse(b, R, -1); },
  mid(c, s) {
    const t = s.t, tor0 = s.st?.ph === "goal", g = tor0 ? s.goalT : 9, { d, f } = takt(t), b = tor0 ? { x: M, y: 200, drin: 1 } : ballOrt(t), an1 = i => (tor0 ? 0 : an(t, i)), wa = x => (tor0 ? 0 : wach(t, x)), hell = x => (tor0 ? 0 : Math.max(beschienen(t, x), 0.85 * wach(t, x))), lx = tor0 ? M : licht0(t);
    c.lineJoin = c.lineCap = "round";
    for (const i of [0, 2]) { const k = an1(i); if (k > 0.02) { c.save(); c.globalAlpha *= k; blit(c, warm(i)); c.restore(); } }
    if (!tor0) lichttanz(c, t, false);
    // Mondstraße auf dem Teich
    for (let i = 0; i < 9; i++) { const y = 272 + i * 5.5, b0 = 16 + i * 6 + 8 * Math.sin(t * Math.PI + i * 1.9); c.fillStyle = `rgba(226,255,246,${0.7 - i * 0.05})`; c.beginPath(); c.ellipse(MOND[0] + 6 * Math.sin(t * Math.PI / 2 + i), y, b0, 1.9, 0, 0, TAU); c.fill(); }
    fenster(c, t); blicke(c, t, b);
    // Pilze: der größte trägt die Schnecke, beim Tanz wippen sie im Takt
    const wipp = x => 1 + 0.07 * wa(x) * Math.sin((t - Math.floor(t)) * TAU * 2 + x);
    for (const [x, h, r, q] of [[1226, 40, 30, 2], [1050, 50, 34, 3], [1138, 66, 66, 1]]) { glow(c, x, 326 - h, r * 1.7, "143,255,214", 0.36 * (1 - hell(x)) + 0.35 * wa(x)); at(c, x, 334, 0, 1 / wipp(x), () => teil(c, "pilz" + q, -r - 14, -h - r - 14, r + 14, 12, hell(x), lx < M ? 0 : 2, (b0, w) => pilz(b0, h, r, w, zu(w, x, 240), q)), wipp(x)); }
    at(c, 1142, 334 - (66 + 66 * 0.93) * wipp(1138), -0.03, 0.8, () => schnecke(c, t, wa(1138), hell(1138)));
    // Tulpen neigen sich zum Licht, beim Tanz klappen sie auf und schunkeln
    for (const [x, h, k1, k2] of [[880, 96, "#5a5bb8", "#e07a9a"], [936, 70, "#4a6bd0", "#c49ae0"], [986, 104, "#6a52ac", "#f08a72"], [338, 78, "#4a6bd0", "#c49ae0"], [292, 96, "#5a5bb8", "#e07a9a"]]) { const k = wa(x); at(c, x, 336, 0, 1, () => tulpe(c, h, clamp((lx - x) / 14, -20, 20) + k * 12 * Math.sin(t * Math.PI * 2 + x), farbmix(k1, k2, Math.max(hell(x) * 0.8, k)), 5, k)); }
    // Mondblüten: nicken im Wind, strecken sich beim Tanz
    for (const [x, y, r, rot, i, sp] of [[138, 74, 140, 0.3, 1, 0], [1644, 62, 146, -0.1, 2, 2]]) { const k = wa(x), L = lx < M ? 0 : 2, h0 = tor0 ? 0 : an(t, sp) + 0.16 * an(t, 2 - sp); at(c, x, y, 0.025 * Math.sin(t * Math.PI / 2 + i) + 0.1 * k * Math.sin(t * Math.PI * 2 + i), 1 + 0.035 * k * Math.sin(t * Math.PI * 4), () => teil(c, "bluete" + i, -r * 1.3, -r * 1.3, r * 1.3, r * 1.3, Math.min(1, Math.max(h0, 0.8 * k)), h0 > 0.5 ? sp : L, (b0, w) => bluete(b0, r, 6.5, rot, w, zu(w, x, y))), 0.95 + 0.03 * k); }
    for (const [x, y, r, rot] of [[268, 242, 58, 0.12], [1488, 250, 54, -0.16]]) at(c, x, y, rot + 0.03 * Math.sin(t * Math.PI / 2 + x), 1, () => halbbluete(c, r, 5.5));
    mondbild(c, tor0 ? 0.5 : t, tor0 ? g : 0);
    // Nebelbänke und Grassaum vor den Pflanzen
    for (const [y, sp, a] of [[312, 26, 0.3], [336, -20, 0.24]]) for (let i = 0; i < 4; i++) glow(c, 160 + i * 500 + Math.sin(t * Math.PI / 4 + i) * sp, y, 360, "168,226,232", a, 0.09);
    const saum = w => b0 => { const f0 = F(w); halme(b0, RX.x0, 540, FT + 8, 26, 66, 45, 5, f0("#1a4f78", "#8a7a66")); halme(b0, 1000, RX.x1, FT + 8, 26, 66, 56, 7, f0("#1a4f78", "#8a7a66")); halme(b0, RX.x0, RX.x1, FT + 10, 14, 36, 150, 9, f0("#2c8288", "#c2b468")); halme(b0, RX.x0, RX.x1, FT + 11, 8, 26, 130, 14, f0("#4fae9e", "#f0dc8e")); if (w >= 0) maske(b0, RX, w); };
    blit(c, layer("nfg-saum", RX.x0, 250, RX.x1, 345, saum(-1))); for (const i of [0, 2]) { const k = an1(i); if (k > 0.02) { c.save(); c.globalAlpha *= k; blit(c, layer("nfg-saum" + i, RX.x0, 250, RX.x1, 345, saum(i))); c.restore(); } }
    if (!tor0) { lichttanz(c, t, true); lichtkegel(c, t); schlagschatten(c, s, t, b); weg(c, t); }
    // Ranke mit den drei Laternen; beim Tor werden sie hochgezogen: Bühne frei
    c.translate(0, -340 * smooth(g / 0.45) * (tor0 ? 1 : 0)); ranke(c);
    if (!tor0) { schwaermer(c, t, false); schleppe(c, t, false); jaegerZeichnen(c, t, b, false); if (b.hinten) drawBall(c, "weltball", b.x, b.y, BR * 0.92, t * 5, 1, null, { t }); }
    LAT.forEach((x, i) => at(c, x, LY[i] - 98, pendel(t, i), 1, () => {
      c.translate(0, 98); const h = tor0 ? (i === 2 ? 1 - smooth(g / 0.3) : 0) : an(t, i), voll = !tor0 && i === 1 + d ? b.drin * (f >= EIN - 0.12 && f < RAUS + 0.1 ? 1 : 0) : 0; let sx = 1, sy = 1;
      if (!tor0 && i === 1 + d) { const q = f - EIN, p = f - RAUS; if (q > 0 && p < 0) { const w = Math.sin(q / 0.38 * Math.PI * 2) * 0.075 * Math.exp(-q * 0.8) + 0.05; sx = 1 + w; sy = 1 - w * 0.8; if (p > -0.2) { const e = smooth((p + 0.2) / 0.2); sx += 0.1 * e; sy -= 0.12 * e; } } else if (p >= 0) { const w = Math.cos(p * 20) * Math.exp(-p * 6); sx = 1 - 0.13 * w; sy = 1 + 0.2 * w; } }
      c.scale(sx, sy); laterne(c, LR, h, { z: zu(-1, x, LY[i]) });
      if (voll > 0.05) inside(c, ell(0, 0, LR - 3, LR * 0.86 - 3), () => { c.globalAlpha *= voll; glow(c, 0, 0, LR, "255,255,236", 0.9); shape(c, ell(0, 0, 50), "#e08a45", null); at(c, 0, 0, d * (f - EIN) * 5, 1, () => { c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * TAU / 4; c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * 27, Math.sin(a) * 27, Math.cos(a + 0.9) * 46, Math.sin(a + 0.9) * 46); } strich(c, 8, "#fff0c0"); }); });
    }));
    if (tor0) return;
    if (f > RAUS && f < RAUS + 0.5) { const p = (f - RAUS) / 0.5, x = LAT[1 + d]; for (let k = 0; k < 9; k++) { const a = 0.35 + k * 0.305, q = 40 + 150 * eo(p); shape(c, K.star(x + Math.cos(a) * q, 128 + Math.sin(a) * q * 0.7 + p * p * 60, 4 * (1 - p), 12 * (1 - p), 4), k % 2 ? "#ffe08a" : MINT_H, null); } }
    schleppe(c, t, true); schwaermer(c, t, true); jaegerZeichnen(c, t, b, true); glow(c, b.x, b.y, 110, "255,190,90", b.hinten ? 0 : 0.7 * (1 - b.drin));
  },
};
/** Vorne im Dunkeln: riesige Halme und Blätter mit Kantenlicht, wir schauen zwischen ihnen hindurch */
function ganzvorn(c, s) {
  const { d } = takt(s.t), tor0 = s.st?.ph === "goal", bild = (i, w) => layer("nfg-vorn" + i, RX.x0, -290, RX.x1, 800, b => {
    for (const e of [1, -1]) {
      const X = v => (e > 0 ? v : W - v), L = w < 0 ? [0.5, -0.8] : [(LAT[w] - X(0)) / 1500 || 0.2, -0.75];
      for (const [x, y, n, br, col] of [[-210, 470, 60, 40, 0], [-150, 560, 66, 34, 1], [-96, 520, 34, 30, 0], [-40, 640, 34, 26, 1], [30, 668, 18, 20, 0], [74, 690, 24, 16, 1]]) { const p = q => { q.moveTo(X(x - br), 800); q.quadraticCurveTo(X(x - br * 0.8), 700, X(x + n), y); q.quadraticCurveTo(X(x + br * 1.1), 700, X(x + br), 800); q.closePath(); }; shape(b, p, F(w)(col ? "#154468" : "#0f3054", col ? "#4b4a5c" : "#3a3850"), null); kante(b, p, ...L, 5, F(w)("rgba(120,226,214,.55)", "rgba(255,200,120,.9)")); shape(b, p, null, INK, 5); }
      for (const [x, y, rot, r] of [[-150, -262, 0.75, 150], [-10, -286, 0.62, 96]]) at(b, X(x), y, 0, e, () => at(b, 0, 0, rot, 1, () => blattH(b, r, w < 0 ? -1 : w, [0.3, 0.9], 6)), 1);
      // Tautropfen am Halm
      for (const [x, y, r] of [[-28, 668, 9], [-60, 596, 7]]) { shape(b, ell(X(x), y, r, r * 1.15), "rgba(190,246,240,.75)", INK, 3); shape(b, ell(X(x) - r * 0.3, y - r * 0.4, r * 0.32), "#fff", null); }
    }
  });
  blit(c, bild("k", -1)); if (!tor0) for (const i of [0, 2]) { const k = an(s.t, i) * 0.8; if (k > 0.02) { c.save(); c.beginPath(); if (i) c.rect(M, -400, W, 1300); else c.rect(-600, -400, 600 + M, 1300); c.clip(); c.globalAlpha *= k; blit(c, bild(i, i)); c.restore(); } }
}

// ---------- 2. Kopf: Luna ----------
/** Lockiges Fell rund um 0,0: r0 Ansatz, r1 Spitzen, n Locken je Seite; sie fallen auf beiden Seiten nach unten */
const locken = (r0, r1, n, wirr = 0) => q => {
  const S = []; for (let k = 0; k < n; k++) { const a = k * Math.PI / n, w = Math.PI / n, r = r1 - wirr * (k % 2) - wirr * 0.5 * (k % 3 === 1), P = (u, l) => [Math.sin(a + u * w) * l, -Math.cos(a + u * w) * l]; S.push([P(0, r0), P(0.2, r * 1.03), P(0.82, r), P(0.8, r0 * 1.02), P(1, r0)]); }
  q.moveTo(...S[0][0]); for (const [, a, b, d, e] of S) { q.quadraticCurveTo(...a, ...b); q.quadraticCurveTo(...d, ...e); } const m = ([x, y]) => [-x, y]; for (const [o, a, b, d] of S.reverse()) { q.quadraticCurveTo(...m(d), ...m(b)); q.quadraticCurveTo(...m(a), ...m(o)); } q.closePath();
};
const FELL = locken(0.99, 1.2, 10, 0.05);
const luna = {
  back(c, ch, x, y, r, dir, lw, o) {
    const t = o.t ?? 1, m = o.mood || "", staub = o.effort && !m, w = lw / r;
    const heb = m === "angry" ? -0.2 : m === "happy" ? -0.12 : m === "sad" ? 0.5 : 0, fl = 1 + (m === "happy" ? 0.07 : 0.03) * Math.sin(t * (m === "happy" ? 11 : 4)), gr = m === "angry" ? 1.0 : m === "sad" ? 0.8 : 0.88;
    const fuehl = { "": 0.42, happy: 0.3, sad: 1.75, angry: 0.92 }[m] ?? 0.42;
    c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
    for (const weiss of [true, false]) {
      for (const d of [-1, 1]) at(c, 0, 0, d * heb, d * gr * fl, () => fluegel(c, w, weiss, m === "angry"), gr);
      for (const d of [-1, 1]) at(c, d * 0.32, -0.88, d * (fuehl + Math.sin(t * 3 + d) * 0.04), 0.88, () => feder(c, w / 0.88, weiss));
      if (weiss) { c.beginPath(); FELL(c); strich(c, w * 2.8, "#fff"); if (m !== "sad") { c.beginPath(); kragen(c); strich(c, w * 2.8, "#fff"); } }
      else if (m !== "sad") { shape(c, kragen, lin(c, 0.2, 1.45, [[0, "#fffdf6"], [0.65, "#fff3dc"], [1, "#f0c99c"]]), INK, w); inside(c, kragen, () => { c.beginPath(); c.arc(0, 0.06, 1.17, 0, TAU); strich(c, 0.1, "#e2b88c"); for (const g of [24, 42, 60, 120, 138, 156]) { const a = g * Math.PI / 180; c.beginPath(); c.moveTo(Math.cos(a - 0.07) * 1.2, Math.sin(a - 0.07) * 1.2); c.quadraticCurveTo(Math.cos(a) * 1.28, Math.sin(a) * 1.28, Math.cos(a) * 1.36, Math.sin(a) * 1.36); strich(c, 0.035, "#d9aa7c"); } }); shape(c, kragen, null, INK, w); }
    }
    if (staub) for (let k = 0; k < 9; k++) { const a = k * TAU / 9 + 0.3, q = 1.5 + 0.2 * (k % 3); shape(c, pelz(Math.cos(a) * q, Math.sin(a) * q * 0.8, 0.2 + 0.05 * (k % 2), 0.26 + 0.05 * (k % 2), 7, k), "#ffe9c4", INK, w * 0.7); shape(c, ell(Math.cos(a + 0.33) * (q + 0.25), Math.sin(a + 0.33) * (q + 0.1) * 0.8, 0.05), "#ffe9c4", null); }
    c.restore();
  },
  face: {
    eye: "slim", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw) {
      const p = FELL, w = lw / r; c.save(); c.translate(x, y); c.scale(r, r);
      const g = c.createRadialGradient(-0.35, -0.45, 0.1, 0, 0, 1.2); g.addColorStop(0, "#fffefa"); g.addColorStop(0.6, "#fff4e0"); g.addColorStop(0.85, "#f6dcba"); g.addColorStop(1, "#d9ab84"); shape(c, p, g, null);
      // innere Lagen: jede Lockenreihe wirft einen Schatten auf die darunter
      inside(c, p, () => { for (const [ri, ra, n, col, kan] of [[0.86, 1.03, 9, "#fdeed6", "#dfb48c"], [0.72, 0.87, 8, "#fff8ea", "#ecc9a2"]]) at(c, 0, -0.02, 0, 1, () => { const l = locken(ri, ra, n, 0.03); at(c, 0, 0.05, 0, 1, () => shape(c, l, kan, null)); shape(c, l, col, null); }); });
      kante(c, p, -0.5, -0.85, 0.06, "#ffffff"); kante(c, p, 0.75, 0.3, 0.06, "rgba(255,176,92,.75)"); shape(c, p, null, INK, w); c.restore();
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
    shape(c, q => { q.moveTo(-0.3, -0.86); q.quadraticCurveTo(-0.3, -1.2, -0.12 + dir * 0.04, -1.3); q.quadraticCurveTo(-0.08, -1.12, 0, -1.08); q.quadraticCurveTo(0.1, -1.26, 0.26 + dir * 0.06, -1.22); q.quadraticCurveTo(0.2, -1.04, 0.32, -0.86); q.quadraticCurveTo(0.14, -0.66, 0.02, -0.72); q.quadraticCurveTo(-0.16, -0.64, -0.3, -0.86); }, "#fffaf0", INK, w * 0.85); c.beginPath(); c.moveTo(-0.12, -1.08); c.quadraticCurveTo(-0.08, -0.94, -0.12, -0.84); c.moveTo(0.14, -1.06); c.quadraticCurveTo(0.12, -0.94, 0.16, -0.84); strich(c, 0.035, "#e2b88c");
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

// ---------- 3. Schuh: heller Samtpantoffel, Mondspitze, Falterflügel an der Ferse, Glühwürmchen in der Sohle ----------
const S_OBEN = q => { q.moveTo(-1.02, 0.6); q.bezierCurveTo(-1.14, 0.2, -1.1, -0.1, -1.04, -0.28); q.lineTo(0.16, -0.5); q.bezierCurveTo(0.8, -0.66, 1.62, -0.3, 1.6, 0.6); q.closePath(); };
const S_MOND = q => { const x = 1.5, y = -0.6, g = 0.55, h = 0.52, P = (a, l) => [x + Math.cos(a) * l, y + Math.sin(a) * l]; q.arc(x, y, h, g - 2.15, g + 2.15); q.bezierCurveTo(...P(g + 1.25, 0.3), ...P(g - 1.25, 0.3), ...P(g - 2.15, h)); q.closePath(); };
const S_SOHLE = q => q.roundRect(-1.14, 0.46, 2.84, 0.38, 0.19);
const S_LOCH = ell(-0.44, -0.4, 0.62, 0.23, -0.18);
const S_FLUEGEL = q => { q.moveTo(-0.62, 0.3); q.bezierCurveTo(-0.95, 0.1, -1.5, 0.22, -1.62, -0.06); q.bezierCurveTo(-1.52, -0.16, -1.5, -0.24, -1.66, -0.44); q.bezierCurveTo(-1.36, -0.62, -0.74, -0.42, -0.5, 0.06); q.closePath(); };
const schuh = {
  outline: s => [S_OBEN, S_SOHLE, S_MOND, S_LOCH, S_FLUEGEL].map(p => () => { s.c.beginPath(); p(s.c); }),
  draw(s, t = 1, lw) {
    const c = s.c; c.lineJoin = c.lineCap = "round";
    shape(c, S_OBEN, "#6f9bff", INK, lw);
    inside(c, S_OBEN, () => { c.fillStyle = lin(c, -0.6, 0.6, [[0, "#9dbeff"], [0.5, "#6f9bff"], [1, "#4b72de"]]); c.fillRect(-1.3, -1, 3.2, 1.8); c.beginPath(); c.moveTo(0.62, -0.32); c.quadraticCurveTo(1.12, -0.22, 1.28, 0.14); strich(c, 0.13, "rgba(235,243,255,.9)"); });
    shape(c, S_OBEN, null, INK, lw);
    // Einstieg: weiche Kante, innen dunkel
    c.beginPath(); S_LOCH(c); strich(c, 0.2 + lw * 1.6, INK); c.beginPath(); S_LOCH(c); c.fillStyle = "#22356f"; c.fill(); strich(c, 0.2, CREME);
    shape(c, S_SOHLE, "#ffdc9c", null); inside(c, S_SOHLE, () => { c.fillStyle = linX(c, -1.14, 1.7, [[0, "#ffb45c"], [0.5, "#ffe6ae"], [1, "#ffb45c"]]); c.fillRect(-1.2, 0.4, 3, 0.5); glow(c, 0.3, 0.65, 0.75, "255,252,214", 0.95 + 0.05 * Math.sin(t * 3)); c.beginPath(); c.moveTo(-1.1, 0.79); c.lineTo(1.66, 0.79); strich(c, 0.09, "rgba(206,112,44,.55)"); shape(c, ell(0.26, 0.65, 0.17, 0.1), "#fffbe0", "#d9862a", lw * 0.4); shape(c, ell(0.46, 0.65, 0.09, 0.09), TINTE_H, null); }); shape(c, S_SOHLE, null, INK, lw);
    c.beginPath(); c.moveTo(-1.0, 0.4); c.bezierCurveTo(-0.2, 0.3, 0.9, 0.42, 1.5, 0.34); strich(c, 0.05, "rgba(214,232,255,.75)");
    shape(c, S_FLUEGEL, MINT, INK, lw); inside(c, S_FLUEGEL, () => { c.beginPath(); c.moveTo(-0.5, 0.0); c.bezierCurveTo(-0.8, -0.44, -1.36, -0.62, -1.7, -0.42); strich(c, 0.17, TINTE_H); }); shape(c, S_FLUEGEL, null, INK, lw); shape(c, ell(-1.26, -0.14, 0.13), GOLD, INK, lw * 0.6);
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
    for (let k = 0; k < n; k++) for (const [dr, w, col] of [[0.1, 0.17, "rgba(12,84,96,.3)"], [-0.12, 0.09, "rgba(255,255,255,.7)"]]) { c.beginPath(); rand5(r, k * TAU / n + dr)(c); strich(c, r * w, col); }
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

/** Bewegung: Vorlage, Schuss, beide laufen; alle hüpfen im Lichttanz; Kopfball unter der Laterne, dann dasselbe zur anderen Seite */
function lage(t) {
  const { d, f } = takt(t), b = ballOrt(t), hops = (a, e, h) => { const q = (f - a) / (e - a); return q > 0 && q < 1 ? 4 * h * q * (1 - q) : 0; };
  const s = { x: mix(LAT[0], 620, smooth((f - 0.3) / 1.15)), h: hops(1.98, 2.36, 62) + hops(2.4, 2.78, 62) + hops(2.84, 3.14, 34), kick: f < 0.3 ? 1 - smooth((f - 0.08) / 0.2) : 0, mood: f < 0.9 ? "" : f < 3.75 ? "happy" : "" };
  const e = { x: mix(W - 620, LAT[2], smooth((f - 0.2) / 1.25)), h: hops(2.0, 2.36, 26) + hops(2.9, 3.4, 40), kick: smooth((f - TAKT + 0.13) / 0.12), mood: f > 1.96 && f < 2.8 ? "happy" : f > 3.15 && f < 3.7 ? "happy" : "" };
  const [l, r] = d > 0 ? [s, e] : [e, s].map(q => ({ ...q, x: W - q.x }));
  return { p: [{ ...l, dir: 1 }, { ...r, dir: -1 }], b: { x: b.x, y: b.y, a: t * TAU * 0.75, r: BR, alpha: b.hinten ? 0 : 1 - b.drin } };
}
export default {
  name: "Nachtfaltergarten", satz: "Alles mit Flügeln will zum Licht, auch der Ball. Trifft er, tanzt der ganze Garten.", zeit: 1.74, szenen: [0.34, 1.74, 2.45], filmdauer: 8,
  arena, hinten: () => {}, vorn: () => {}, ganzvorn, lage,
  kopf: { name: "Luna", char: { skin: "#fff1d8", hair: "#ffcf4a", acc: "#8fe8c2" }, stil: luna, superName: "Mottenlicht", superSatz: "Am Tor geht eine Laterne an, der Ball flattert hin. Ein Kopfball löscht sie.", superFarbe: "#ffae5e" },
  schuh, ball, rahmen, tor, knopf: "#ffcf4a", start,
};
