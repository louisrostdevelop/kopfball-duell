// Kopfüber: zwei Schwerkräfte, ein türkises Band dazwischen. Unten Sonnengelb, oben Mitternachtsblau, beide Hälften aus
// denselben Möbeln und Häusern (nur gespiegelt, P = Farbtafel). Die Dreiteilung Gelb/Türkis/Nacht steckt in jedem Teil.
import * as K from "../kit.js";
const { INK, TAU, FT, G, M, W, GOAL_W, ell, shape, box, lin, linX, at, mix, clamp, smooth, eo, back, inside, streu, glow, strich, feld, aus, einmal, star, poly, blit } = K;

// ---------- Farbwelt ----------
const GELB = "#ffd02e", GELBH = "#ffec94", GELBD = "#f09a12", CREME = "#fff8e0", NACHT = "#24378f", NACHTD = "#121c56", NACHTH = "#5470e0", TUE = "#27dccb", TUEH = "#b2fff4", TUED = "#0a8f9c", ROT = "#ff6a55", ROTD = "#cf3f3c";
const TAG = { tag: true, wand: ["#ffd659", "#ffe791"], muster: "rgba(255,255,255,.38)", boden: ["#ffeec0", "#fbdf9c"], fuge: "rgba(196,128,30,.45)", leiste: CREME, leisteD: "#eec25c", polster: "#ff9f2e", polsterH: "#ffbe55", polsterD: "#dc7414", kissen: TUE, holz: "#c06c22", schirm: "#fff3c2", schirmD: "#f3c65a", blatt: "#4fb35f", blattD: "#2d8a4c", topf: ROT };
const DUNK = { tag: false, wand: ["#1a2873", "#2c419f"], muster: "rgba(140,165,255,.13)", boden: ["#3249ac", "#293d99"], fuge: "rgba(10,16,60,.6)", leiste: "#8ea4f2", leisteD: "#4c63c4", polster: "#6a55d6", polsterH: "#8d7bf0", polsterD: "#4635a3", kissen: TUE, holz: "#3a4db4", schirm: "#fff0a8", schirmD: "#ffc93f", blatt: "#2f8f9c", blattD: "#1c6680", topf: "#8f7bf0" };
/** an der Waagerechten y gespiegelt zeichnen: oben ist das neue Unten */
const kopfueber = (c, y, fn) => { c.save(); c.translate(0, 2 * y); c.scale(1, -1); fn(); c.restore(); };
const zug = (c, l) => l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
const zug2 = (c, l) => l.forEach(([x, y]) => c.lineTo(x, y));
const doppel = (c, w, col, rand = 7) => { strich(c, w + rand, INK); strich(c, w, col); };
const funkel = (c, x, y, r, col = "#fff") => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * 0.2 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };

// ---------- Kleine Dinge (Fuß bei 0,0) ----------
/** breiter Pfeil, zeigt nach unten, Mitte 0,0 */
const PF = (b, l) => poly([[-b * 0.27, -l / 2], [b * 0.27, -l / 2], [b * 0.27, l / 2 - b * 0.52], [b * 0.55, l / 2 - b * 0.52], [0, l / 2], [-b * 0.55, l / 2 - b * 0.52], [-b * 0.27, l / 2 - b * 0.52]]);
function pfeil(c, b, l, f, lw = 9) { shape(c, PF(b, l), null, "#fff", lw * 2.6); shape(c, PF(b, l), lin(c, -l / 2, l / 2, f), INK, lw); c.save(); c.beginPath(); PF(b, l)(c); c.clip(); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-b * 0.2, -l / 2 + lw * 0.7, b * 0.09, l * 0.52); c.restore(); }
const PG = [[0, GELBH], [0.5, GELB], [1, "#ff9d14"]], PN = [[0, "#8fb0ff"], [0.5, "#4a72f0"], [1, "#2b48c4"]];
function tasse(c, s = 1, tee = true) { at(c, 0, 0, 0, s, () => { c.beginPath(); c.arc(20, -15, 9, -1.4, 1.5); doppel(c, 5, TUE, 7); shape(c, q => { q.moveTo(-20, -28); q.bezierCurveTo(-20, -4, -13, 0, -8, 0); q.lineTo(8, 0); q.bezierCurveTo(13, 0, 20, -4, 20, -28); q.closePath(); }, CREME, INK, 4); c.fillStyle = TUE; c.fillRect(-17, -17, 34, 5); shape(c, ell(0, -28, 20, 5), tee ? "#c8702a" : CREME, INK, 3.5); }); }
/** Teekanne, einfarbig Koralle, Henkel links, Tülle rechts, Deckel mit weißem Knopf */
function kanne(c, s = 1) { at(c, 0, 0, 0, s, () => {
  c.beginPath(); c.ellipse(-38, -32, 19, 21, 0, 0.7, 5.6); doppel(c, 8, ROT, 8);
  shape(c, q => { q.moveTo(20, -8); q.bezierCurveTo(48, -10, 56, -26, 58, -44); q.quadraticCurveTo(60, -54, 72, -58); q.lineTo(58, -70); q.quadraticCurveTo(42, -62, 40, -48); q.quadraticCurveTo(38, -36, 22, -38); q.closePath(); }, ROT, INK, 5);
  shape(c, q => { q.moveTo(-26, 0); q.bezierCurveTo(-44, -14, -42, -60, -14, -62); q.lineTo(14, -62); q.bezierCurveTo(42, -60, 44, -14, 26, 0); q.closePath(); }, lin(c, -62, 0, [[0, "#ff8d78"], [0.55, ROT], [1, ROTD]]), INK, 5);
  c.beginPath(); c.moveTo(-24, -24); c.quadraticCurveTo(-26, -42, -14, -50); strich(c, 6, "rgba(255,255,255,.75)");
  shape(c, q => { q.moveTo(-20, -60); q.quadraticCurveTo(-14, -78, 0, -78); q.quadraticCurveTo(14, -78, 20, -60); q.closePath(); }, "#ff8d78", INK, 5); shape(c, ell(0, -83, 7), "#fff", INK, 4.5); }); }
/** Tortenstück mit Kirsche */
function kuchen(c, s = 1) { at(c, 0, 0, 0, s, () => {
  shape(c, poly([[-34, -36], [30, -36], [30, 0], [-34, 0]]), "#ffdf8e", INK, 5); c.fillStyle = ROT; c.fillRect(-31.5, -22, 59, 7); c.fillStyle = "#f2b551"; c.fillRect(-31.5, -8, 59, 6);
  shape(c, q => { q.moveTo(-36, -36); q.lineTo(-10, -50); q.lineTo(32, -46); q.lineTo(32, -32); q.quadraticCurveTo(26, -20, 20, -31); q.quadraticCurveTo(12, -18, 4, -31); q.quadraticCurveTo(-4, -16, -12, -31); q.quadraticCurveTo(-20, -22, -26, -31); q.closePath(); }, "#fff", INK, 4.5);
  shape(c, ell(6, -56, 10), ROT, INK, 4); c.fillStyle = "#fff"; c.beginPath(); c.arc(3, -59, 2.6, 0, TAU); c.fill(); c.beginPath(); c.moveTo(7, -65); c.quadraticCurveTo(10, -78, 20, -80); strich(c, 4, INK); }); }
const teller = (c, b = 46) => shape(c, q => { q.moveTo(-b, -8); q.quadraticCurveTo(0, 14, b, -8); q.closePath(); }, CREME, INK, 4.5);
function hand(c, x, y, a, s = 1) { at(c, x, y, a, s, () => { shape(c, q => { q.ellipse(0, 0, 15, 13, 0, 0, TAU); }, "#fff", INK, 5); shape(c, ell(3, -12, 5, 8, 0.5), "#fff", INK, 4); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, -4, 7, 0, TAU); c.fill(); }); }

// ---------- Katze ----------
const KG = { fell: "#ff9f3a", dunkel: "#d9701a", hell: "#fff1cf" }, KN = { fell: "#7d8cf0", dunkel: "#4a58c8", hell: "#dbe2ff" };
function katzenkopf(c, F, m, bx = 0, by = 0) {
  for (const s of [-1, 1]) { shape(c, poly([[s * 25, -10], [s * 24, -37], [s * 6, -24]]), F.fell, INK, 5); c.fillStyle = ROT; c.beginPath(); zug(c, [[s * 20, -17], [s * 20.5, -28], [s * 12, -22]]); c.fill(); }
  shape(c, ell(0, 0, 29, 25), F.fell, INK, 5); inside(c, ell(0, 0, 27, 23), () => { c.fillStyle = F.dunkel; for (const x of [-8, 0, 8]) c.fillRect(x - 2, -26, 4, 12); c.fillStyle = F.hell; c.beginPath(); c.ellipse(0, 13, 15, 11, 0, 0, TAU); c.fill(); });
  const e = m === "schreck" ? 9.5 : 7; for (const s of [-1, 1]) { shape(c, ell(s * 11, -3, e * 0.9, e), "#fff", INK, 3.5); c.fillStyle = INK; c.beginPath(); c.arc(s * 11 + bx * 3, -3 + by * 3.5, m === "schreck" ? 3 : 4, 0, TAU); c.fill(); }
  c.fillStyle = ROTD; c.beginPath(); zug(c, [[-4, 6], [4, 6], [0, 10]]); c.fill(); if (m === "schreck") shape(c, ell(0, 16, 5, 6), "#7a1f2b", INK, 3); else { c.beginPath(); c.moveTo(-7, 12); c.quadraticCurveTo(-3, 16, 0, 11); c.quadraticCurveTo(3, 16, 7, 12); strich(c, 3, INK); }
  c.beginPath(); for (const s of [-1, 1]) for (const d of [-2, 4]) { c.moveTo(s * 20, 7 + d); c.lineTo(s * 40, 4 + d * 2); } strich(c, 2.6, INK);
}
/** pose: sitzt | schleicht | schreck; schaut nach +x */
function katze(c, pose, F, t, blick = [1, -1], m = "") {
  const wip = Math.sin(t * 3);
  if (pose === "sitzt") {
    c.beginPath(); c.moveTo(-22, -10); c.bezierCurveTo(-70, 4, -74, -40, -54, -50 + wip * 4); doppel(c, 12, F.fell);
    shape(c, q => { q.moveTo(-30, 0); q.bezierCurveTo(-40, -50, -16, -78, 6, -76); q.bezierCurveTo(26, -70, 26, -30, 26, 0); q.closePath(); }, F.fell, INK, 5); c.fillStyle = F.dunkel; for (const y of [-26, -40, -54]) { c.beginPath(); c.ellipse(-23 + (y + 26) * -0.18, y, 9, 3.5, 0.3, 0, TAU); c.fill(); }
    c.fillStyle = F.hell; c.beginPath(); c.ellipse(13, -44, 9, 18, 0, 0, TAU); c.fill(); shape(c, ell(14, -4, 14, 7), F.hell, INK, 4); at(c, 10, -86, -0.18, 1, () => katzenkopf(c, F, m, blick[0], blick[1])); return;
  }
  if (pose === "schleicht") {
    c.beginPath(); c.moveTo(-60, -38); c.bezierCurveTo(-96, -40, -92, -86, -112 + wip * 6, -90); doppel(c, 13, F.fell);
    for (const [x, d] of [[-44, 0], [-20, 1], [34, 0], [54, 1]]) { const h = Math.sin(t * 4 + d * 3 + x) * 8; c.beginPath(); c.moveTo(x, -26); c.lineTo(x + h, -6); doppel(c, 13, d ? F.dunkel : F.fell); }
    shape(c, q => { q.moveTo(-68, -30); q.bezierCurveTo(-66, -66, -20, -52, 14, -56); q.bezierCurveTo(50, -62, 72, -50, 66, -26); q.bezierCurveTo(40, -10, -50, -6, -68, -30); q.closePath(); }, F.fell, INK, 5); c.fillStyle = F.dunkel; for (const x of [-42, -24, -6]) { c.beginPath(); c.ellipse(x, -47, 4, 10, 0.2, 0, TAU); c.fill(); }
    at(c, 78, -48, 0.06, 1.02, () => katzenkopf(c, F, m, m ? 0 : 1, 0)); return;
  }
  // Schreck: Beine und runder Buckel in einem Umriss, Schwanz steil hoch und leicht gesträubt
  const SW = q => { const A = [], B = []; for (let i = 0; i <= 12; i++) { const k = i / 12, x = -50 - 34 * Math.sin(k * 2.1), y = -48 - k * 92, b = 8 + 5 * Math.sin(Math.PI * k) + (i % 2 ? 3 : 0); A.push([x - b, y]); B.unshift([x + b, y + 2]); } zug(q, A); q.quadraticCurveTo(A[12][0] + 8, A[12][1] - 14, B[0][0], B[0][1]); zug2(q, B); q.closePath(); };
  shape(c, SW, F.fell, INK, 5);
  for (const x of [-26, 40]) shape(c, box(x - 9, -46, 18, 46, [4, 4, 9, 9]), F.dunkel, INK, 5);
  const K1 = q => { q.moveTo(-64, -9); q.lineTo(-66, -48); q.bezierCurveTo(-60, -124, 52, -130, 68, -50); q.lineTo(68, -9); q.quadraticCurveTo(68, 0, 59, 0); q.quadraticCurveTo(48, 0, 48, -9); q.lineTo(46, -36); q.quadraticCurveTo(0, -64, -42, -36); q.lineTo(-43, -9); q.quadraticCurveTo(-43, 0, -53, 0); q.quadraticCurveTo(-64, 0, -64, -9); q.closePath(); };
  shape(c, K1, F.fell, INK, 5); inside(c, K1, () => { c.beginPath(); for (const [x, y, a] of [[-38, -92, -0.5], [-14, -106, -0.18], [12, -106, 0.14]]) { c.moveTo(x, y); c.lineTo(x - Math.sin(a) * 22, y + 24); } strich(c, 8, F.dunkel); c.fillStyle = F.hell; for (const x of [-53, 58]) c.fillRect(x - 14, -11, 28, 14); }); c.beginPath(); K1(c); strich(c, 5, INK);
  at(c, 76, -84, -0.1, 1.12, () => katzenkopf(c, F, "schreck", 0.5, 1));
}

// ---------- Oma (sitzt, Sitzfläche bei 0,0) ----------
function oma(c, t) {
  const ruhe = Math.sin(t * 1.6) * 1.5;
  for (const x of [-20, 16]) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x + 4, 30); doppel(c, 13, "#ffe0c2"); shape(c, q => { q.moveTo(x - 9, 28); q.lineTo(x + 14, 28); q.quadraticCurveTo(x + 32, 32, x + 28, 44); q.lineTo(x - 9, 44); q.closePath(); }, ROT, INK, 5); shape(c, ell(x + 14, 30, 6), "#fff", INK, 3.5); }
  shape(c, q => { q.moveTo(-42, 10); q.bezierCurveTo(-46, -50, -30, -76, 0, -76); q.bezierCurveTo(30, -76, 46, -50, 42, 10); q.quadraticCurveTo(0, 20, -42, 10); q.closePath(); }, lin(c, -76, 12, [[0, "#ffdc55"], [1, "#f3a21c"]]), INK, 5.5);
  c.beginPath(); c.moveTo(-3, -70); c.lineTo(-3, 8); strich(c, 4, GELBD); c.fillStyle = TUE; for (const y of [-52, -32, -12]) { c.beginPath(); c.arc(5, y, 4, 0, TAU); c.fill(); }
  at(c, 0, -106 + ruhe, 0, 1, () => {
    shape(c, ell(0, -44, 19, 17), "#eef0ff", INK, 5); shape(c, ell(0, -5, 41, 38), "#dfe4ff", INK, 5.5); shape(c, ell(0, 3, 32, 31), "#ffdcbc", INK, 4.5); shape(c, q => { q.moveTo(-34, -2); q.quadraticCurveTo(-24, -34, 0, -31); q.quadraticCurveTo(24, -34, 34, -2); q.quadraticCurveTo(20, -19, 0, -18); q.quadraticCurveTo(-20, -19, -34, -2); q.closePath(); }, "#f6f7ff", INK, 4);
    for (const s of [-1, 1]) { shape(c, ell(s * 13, 2, 11, 10.5), "rgba(200,255,250,.85)", TUED, 4.5); c.beginPath(); c.arc(s * 13, 4, 5, Math.PI * 1.1, Math.PI * 1.9); strich(c, 3.6, INK); c.fillStyle = "rgba(255,110,100,.45)"; c.beginPath(); c.arc(s * 20, 16, 6, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(0, 15, 8, 0.25, Math.PI - 0.25); strich(c, 4, INK);
  });
}

// ---------- Möbel (Fuß bei 0,0) ----------
function sofa(c, P, b = 300) {
  const h = b / 2; for (const s of [-1, 1]) shape(c, box(s * (h - 34) - 8, -14, 16, 18, 3), P.holz, INK, 4.5);
  shape(c, box(-h + 14, -132, b - 28, 100, [34, 34, 8, 8]), lin(c, -132, -40, [[0, P.polsterH], [1, P.polster]]), INK, 6.5); c.fillStyle = P.polsterD; for (const x of [-0.25, 0, 0.25]) { c.beginPath(); c.arc(x * b, -98, 5, 0, TAU); c.fill(); }
  c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -120); strich(c, 3.5, P.polsterD);
  for (const s of [-1, 1]) shape(c, box(s > 0 ? 2 : -h + 34, -70, h - 36, 34, 12), lin(c, -70, -36, [[0, P.polsterH], [1, P.polster]]), INK, 5.5);
  shape(c, box(-h + 24, -40, b - 48, 30, 6), P.polsterD, INK, 5.5); for (const s of [-1, 1]) { shape(c, box(s * (h - 22) - 24, -90, 48, 82, [24, 24, 8, 8]), lin(c, -90, -8, [[0, P.polsterH], [0.4, P.polster], [1, P.polsterD]]), INK, 6.5); c.beginPath(); c.arc(s * (h - 22), -66, 10, 0, TAU); strich(c, 4, P.polsterD); }
}
const kissen = (c, x, y, a, P) => at(c, x, y, a, 1, () => { shape(c, q => { q.moveTo(-24, -24); q.quadraticCurveTo(0, -18, 24, -24); q.quadraticCurveTo(18, 0, 24, 24); q.quadraticCurveTo(0, 18, -24, 24); q.quadraticCurveTo(-18, 0, -24, -24); q.closePath(); }, P.kissen, INK, 5); shape(c, star(0, 0, 11, 5), P.tag ? GELBH : "#fff", null); });
function lampe(c, P) {
  shape(c, ell(0, -2, 34, 9), P.holz, INK, 5); c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -150); doppel(c, 7, P.holz); c.beginPath(); c.moveTo(18, -134); c.lineTo(18, -100); strich(c, 4, INK); shape(c, ell(18, -97, 5), TUE, INK, 3);
  const S = poly([[-28, -190], [28, -190], [48, -130], [-48, -130]]); shape(c, S, lin(c, -190, -130, [[0, P.schirmD], [1, P.schirm]]), INK, 6); inside(c, S, () => { c.fillStyle = TUE; c.fillRect(-50, -142, 100, 7); });
}
function pflanze(c, P, t = 0) {
  for (const [a, l] of [[-1.05, 86], [1.05, 86], [-0.55, 112], [0.55, 112], [0, 124]]) at(c, 0, -44, a + Math.sin(t + a * 3) * 0.03, 1, () => { shape(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(-24, -l * 0.6, 0, -l); q.quadraticCurveTo(24, -l * 0.6, 0, 0); q.closePath(); }, Math.abs(a) > 0.8 ? P.blattD : P.blatt, INK, 5); c.beginPath(); c.moveTo(0, -8); c.lineTo(0, -l * 0.75); strich(c, 3, "rgba(255,255,255,.3)"); });
  shape(c, poly([[-32, -52], [32, -52], [24, 0], [-24, 0]]), P.topf, INK, 6); shape(c, box(-37, -60, 74, 16, 6), P.topf, INK, 5.5);
}
/** Fenster, Mitte oben; tag: Sonne und Hügel, nacht: Mond und Sterne (im gespiegelten Raum) */
function fenster(c, P, b, h) {
  const x = -b / 2, y = -h; shape(c, box(x - 13, y - 13, b + 26, h + 26, 12), P.leiste, INK, 6.5);
  inside(c, box(x, y, b, h, 6), () => {
    c.fillStyle = lin(c, y, 0, P.tag ? [[0, "#5fd3ee"], [1, "#d8fbf2"]] : [[0, "#0b1246"], [1, "#2b3f9e"]]); c.fillRect(x, y, b, h);
    if (P.tag) { glow(c, 62, y + 48, 90, "255,240,150", 1); shape(c, ell(62, y + 48, 27), "#ffe45c", null); wolke(c, -70, y + 54, 0.7, "#fff"); c.fillStyle = "#8ed36a"; c.beginPath(); c.ellipse(-60, 14, 130, 44, 0, 0, TAU); c.fill(); c.fillStyle = "#63b85c"; c.beginPath(); c.ellipse(90, 20, 120, 40, 0, 0, TAU); c.fill(); }
    else { glow(c, 62, y + 50, 90, "200,215,255", 0.8); c.fillStyle = "#fff3c0"; c.beginPath(); c.arc(62, y + 50, 29, 0, TAU); c.fill(); c.fillStyle = "#eed893"; for (const [a, d, r] of [[-10, -6, 7], [9, 8, 5], [6, -13, 4]]) { c.beginPath(); c.arc(62 + a, y + 50 + d, r, 0, TAU); c.fill(); } for (let i = 0; i < 9; i++) { const [u, v] = streu(i * 2 + 3); funkel(c, x + 14 + u * b * 0.62, y + 12 + v * h * 0.7, 4 + i % 3 * 2.5); } c.fillStyle = "#131c5c"; c.beginPath(); c.ellipse(-60, 14, 130, 38, 0, 0, TAU); c.ellipse(90, 20, 120, 34, 0, 0, TAU); c.fill(); }
  });
  c.beginPath(); c.moveTo(0, y); c.lineTo(0, 0); c.moveTo(x, y + h * 0.5); c.lineTo(x + b, y + h * 0.5); strich(c, 13, INK); strich(c, 7, P.leiste); c.beginPath(); box(x, y, b, h, 6)(c); strich(c, 4.5, INK);
  for (const s of [-1, 1]) { const V = q => { q.moveTo(s * (b / 2 + 34), y - 20); q.lineTo(s * (b / 2 - 44), y - 20); q.quadraticCurveTo(s * (b / 2 - 42), y + h * 0.5, s * (b / 2 + 4), y + h * 0.66); q.quadraticCurveTo(s * (b / 2 - 8), 0, s * (b / 2 - 18), 18); q.lineTo(s * (b / 2 + 38), 18); q.closePath(); }; shape(c, V, linX(c, s * (b / 2 - 40), s * (b / 2 + 36), [[0, P.polsterH], [1, P.polster]]), INK, 6); shape(c, box(s * (b / 2 + 19) - 19, y + h * 0.62, 38, 12, 5), TUE, INK, 4); }
  c.beginPath(); c.moveTo(-b / 2 - 48, y - 22); c.lineTo(b / 2 + 48, y - 22); doppel(c, 8, P.holz); for (const s of [-1, 1]) shape(c, ell(s * (b / 2 + 50), y - 22, 9), TUE, INK, 4.5);
}
function wolke(c, x, y, s, col, rand) { at(c, x, y, 0, s, () => { const p = q => { q.moveTo(-46, 14); q.arc(-34, 0, 17, 2.2, 4.9); q.arc(-6, -14, 24, 3.5, 5.9); q.arc(28, -2, 18, 4.5, 1.1); q.closePath(); }; shape(c, p, col, rand, 6); }); }

// ---------- Tilda Kopfstand ----------
// Runder Kopf mit zwei Frisuren: oben sonnengelb, unten mitternachtsblau, jede mit zwei Zöpfen in türkisen Haargummis.
// Um 180 Grad gedreht (rot) ist sie wieder ein ganzes Gesicht, nur die Farben haben getauscht. Augen genau in der Mitte.
const lage4 = (m, dir, t, auf) => m === "happy" && auf ? { rot: 0, ges: 0 } : m === "happy" ? { rot: Math.PI + Math.sin(t * 6) * 0.1, ges: Math.sin(t * 6) * 0.1 } : m === "angry" ? { rot: -dir * 0.42, ges: -dir * 0.12 } : m === "sad" ? { rot: dir * 0.1, ges: dir * 0.1 } : { rot: Math.sin(t * 2) * 0.02, ges: 0 };
const HAAR = [{ f: [[0, "#fff0a0"], [0.45, GELB], [1, "#f5a417"]], linie: "#d98a10", glanz: "#fffbe0", braue: "#c57408" }, { f: [[0, "#5f7bee"], [0.45, "#2f49b4"], [1, NACHTD]], linie: "#16236e", glanz: "#a9bcff", braue: "#1b2a78" }];
/** Haarkappe mit Scheitel und spitzen Strähnen; halb = 0 oben, 1 unten (dieselbe Form, auf den Kopf gestellt) */
const kappe = r => q => { const P = (x, y) => [x * r, y * r]; q.moveTo(...P(-1.1, 0.02)); q.quadraticCurveTo(...P(-0.84, -0.12), ...P(-0.78, -0.36)); q.quadraticCurveTo(...P(-0.66, -0.4), ...P(-0.6, -0.3)); q.quadraticCurveTo(...P(-0.38, -0.44), ...P(-0.3, -0.68)); q.quadraticCurveTo(...P(-0.1, -0.44), ...P(0.24, -0.44)); q.quadraticCurveTo(...P(0.2, -0.54), ...P(0.22, -0.62)); q.quadraticCurveTo(...P(0.46, -0.36), ...P(0.72, -0.3)); q.quadraticCurveTo(...P(0.84, -0.12), ...P(1.1, 0.02)); q.lineTo(...P(1.2, -1.2)); q.lineTo(...P(-1.2, -1.2)); q.closePath(); };
/** Zopf: drei Strähnen, wächst nach +x */
const zopf = (r, m) => q => { const L = m === "angry" ? 1.16 : 1, B = m === "sad" ? 0.7 : 1, P = (x, y) => [x * r * L, y * r * B]; q.moveTo(...P(-0.08, -0.15)); q.bezierCurveTo(...P(0.1, -0.4), ...P(0.3, -0.5), ...P(0.54, -0.46)); q.quadraticCurveTo(...P(0.44, -0.34), ...P(0.44, -0.24)); q.quadraticCurveTo(...P(0.6, -0.2), ...P(0.78, -0.02)); q.quadraticCurveTo(...P(0.58, 0.02), ...P(0.46, 0.14)); q.quadraticCurveTo(...P(0.5, 0.26), ...P(0.6, 0.38)); q.bezierCurveTo(...P(0.34, 0.44), ...P(0.1, 0.36), ...P(-0.08, 0.15)); q.closePath(); };
function zoepfe(c, r, m, dir, t, lw, rand) {
  for (const h of [0, 1]) for (const s of [-1, 1]) {
    const v = h ? 1 : -1, a0 = v * (h ? 0.56 : 0.66), wipp = Math.sin(t * 3 + h * 2 + s) * 0.05, haeng = m === "sad" ? (h ? 0.5 : 0.75) : 0;
    c.save(); c.scale(s, 1); c.translate(Math.cos(a0) * r * 1.0, Math.sin(a0) * r * 1.0); c.rotate(a0 + wipp + haeng); c.scale(1, h ? 1 : -1);
    const Z = zopf(r, m); if (rand) { shape(c, Z, "#fff", "#fff", lw * 4.6); c.restore(); continue; }
    shape(c, Z, linX(c, 0, r * 0.75, HAAR[h].f), INK, lw * 1.05); c.beginPath(); c.moveTo(r * 0.14, r * 0.05); c.quadraticCurveTo(r * 0.36, r * 0.02, r * 0.52, -r * 0.02); strich(c, lw * 0.6, HAAR[h].linie); c.beginPath(); c.moveTo(r * 0.14, -r * 0.21); c.quadraticCurveTo(r * 0.24, -r * 0.33, r * 0.36, -r * 0.36); strich(c, lw * 0.95, HAAR[h].glanz);
    shape(c, box(-r * 0.09, -r * 0.2, r * 0.2, r * 0.4, r * 0.09), TUE, INK, lw * 0.95); c.beginPath(); c.moveTo(r * 0.01, -r * 0.1); c.lineTo(r * 0.01, -r * 0.02); strich(c, lw * 0.6, TUEH); c.restore();
  }
}
const tilda = {
  back(c, ch, x, y, r, dir, lw, o) { const m = o.mood || "", t = o.t || 0, L = lage4(m, dir, t, o.aufrecht); at(c, x, y, L.rot, 1, () => { zoepfe(c, r, m, dir, t, lw, true); }); },
  face: { eye: "shades", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0, L = lage4(m, dir, t, o.aufrecht);
    at(c, x, y, L.rot, 1, () => {
      inside(c, ell(0, 0, r - lw * 0.9), () => {
        c.fillStyle = "#ffd9b4"; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = lin(c, -r, r, [[0, "rgba(255,245,225,.6)"], [0.45, "rgba(255,240,220,.25)"], [1, "rgba(220,130,80,.4)"]]); c.fillRect(-r, -r, 2 * r, 2 * r);
        if (o.mond) { c.fillStyle = lin(c, -r * 0.5, 0, [[0, "rgba(150,178,255,.75)"], [1, "rgba(170,192,255,.5)"]]); c.fillRect(-r, -r, 2 * r, r); c.fillStyle = "rgba(255,214,90,.28)"; c.fillRect(-r, 0, 2 * r, r); }
        for (const h of [0, 1]) at(c, 0, 0, h * Math.PI, 1, () => {
          shape(c, kappe(r), h ? lin(c, -r * 0.3, -r, [[0, "#3f5bcb"], [0.5, "#2a42a8"], [1, NACHTD]]) : lin(c, -r, -r * 0.3, [[0, "#ffe986"], [0.5, GELB], [1, "#f7b01c"]]), INK, lw * 0.95);
          c.beginPath(); c.moveTo(-r * 0.3, -r * 0.72); c.quadraticCurveTo(-r * 0.3, -r * 0.86, -r * 0.22, -r); c.moveTo(r * 0.3, -r * 0.64); c.quadraticCurveTo(r * 0.56, -r * 0.56, r * 0.72, -r * 0.46); strich(c, lw * 0.6, HAAR[h].linie);
          c.beginPath(); c.arc(0, 0, r * 0.76, -Math.PI * (h ? 0.2 : 0.8), -Math.PI * (h ? 0.32 : 0.68), h === 1); strich(c, lw * 1.15, HAAR[h].glanz);
        });
      });
      c.beginPath(); c.arc(0, 0, r - lw * 0.5, 0, TAU); strich(c, lw, INK); zoepfe(c, r, m, dir, t, lw);
    });
    at(c, x, y, L.ges, 1, () => {
      const look = o.look ?? (dir > 0 ? 0 : Math.PI), fx = dir * r * 0.06, es = r * 0.235, ey = -r * 0.03, gedreht = Math.cos(L.rot) < 0;
      for (const s of [-1, 1]) {
        const ex = fx + s * r * 0.3;
        if (o.blink || m === "happy") { c.beginPath(); c.arc(ex, ey + es * 0.4, es * 0.78, Math.PI * 1.08, Math.PI * 1.92); strich(c, lw * 1.1, INK); }
        else { shape(c, ell(ex, ey, es * 0.9, es * 1.06), "#fff", INK, lw * 0.75); const px = ex + Math.cos(look) * es * 0.34, py = ey + Math.sin(look) * es * 0.44 + (m === "sad" ? es * 0.2 : 0); c.fillStyle = INK; c.beginPath(); c.arc(px, py, es * 0.52, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px - es * 0.16, py - es * 0.2, es * 0.18, 0, TAU); c.fill(); }
        if (m === "angry" || m === "sad") { const z = m === "angry" ? 1 : -1; c.beginPath(); c.moveTo(ex - s * es * 0.85, ey - es * (1.25 - z * 0.45) - es * 0.3); c.lineTo(ex + s * es * 0.95, ey - es * (1.25 + z * 0.45) - es * 0.3); strich(c, lw * 1.9, INK); strich(c, lw * 0.8, HAAR[gedreht ? 1 : 0].braue); }
      }
      c.fillStyle = "rgba(255,95,95,.42)"; for (const s of [-1, 1]) { c.beginPath(); c.arc(fx * 0.4 + s * r * 0.53, r * 0.2, r * 0.088, 0, TAU); c.fill(); }
      K.mouthStd(c, fx, r * (m === "sad" ? 0.29 : m === "happy" ? 0.29 : 0.31), r, dir, lw, m, m === "happy" ? 0.8 : 0.7);
    });
  },
};

// ---------- Arena ----------
const BA = 135, OBEN = 2 * BA - FT, SOF = 432, FEN = 1372;                    // Band, hintere Deckenkante, Möbelorte
/** ein Zimmer: Wand vom Band bis FT, Boden bis zum Bildrand; oben dasselbe gespiegelt */
function zimmer(b, R, P) {
  const w = R.x1 - R.x0, y1 = Math.max(R.y1, 2 * BA - R.y0) + 10; b.fillStyle = lin(b, BA, FT, [[0, P.wand[1]], [1, P.wand[0]]]); b.fillRect(R.x0, BA, w, FT - BA);
  // Tapete: Rauten, abwechselnd mit kleinen Pfeilen
  b.fillStyle = P.muster; for (let i = -14; i < 15; i++) for (let j = 0; j < 4; j++) { const x = M + (i + (j % 2) * 0.5) * 84, y = BA + 34 + j * 46; b.beginPath(); if (j % 2) PF(20, 26)(b); at(b, x, y, 0, 1, () => { b.beginPath(); if (j % 2) PF(20, 26)(b); else star(0, 0, 11, 4, 4)(b); b.fill(); }); }
  shape(b, box(R.x0 - 9, FT - 30, w + 18, 34, 0), P.leiste, INK, 5); b.fillStyle = P.leisteD; b.fillRect(R.x0, FT - 11, w, 11);
  // Dielen laufen zum Fluchtpunkt, mit versetzten Stößen
  const VY = G - (G - FT) / 0.18, X = (x, y) => M + (x - M) * (y - VY) / (G - VY), n = 30, br = W / 18; b.save(); b.beginPath(); b.rect(R.x0, FT + 2, w, y1 - FT); b.clip();
  for (let i = -n; i < n; i++) { const a = M + i * br, e = a + br; b.beginPath(); zug(b, [[X(a, FT), FT], [X(e, FT), FT], [X(e, y1), y1], [X(a, y1), y1]]); b.closePath(); b.fillStyle = P.boden[Math.abs(i) % 2]; b.fill(); const [u, v] = streu(i + 40); if (i % 3 === 0) { b.fillStyle = "rgba(255,255,255,.14)"; b.fill(); } b.strokeStyle = P.fuge; b.lineWidth = 2.6; b.stroke(); for (const q of [u * 0.4, 0.45 + v * 0.45]) { const y = FT + q * (G + 60 - FT); b.beginPath(); b.moveTo(X(a, y), y); b.lineTo(X(e, y), y); b.stroke(); } }
  b.fillStyle = lin(b, FT, FT + 90, P.tag ? [[0, "rgba(190,110,20,.38)"], [1, "rgba(190,110,20,0)"]] : [[0, "rgba(6,10,50,.55)"], [1, "rgba(6,10,50,0)"]]); b.fillRect(R.x0, FT, w, 90); b.restore();
  K.fieldLines(b, P.tag ? "rgba(255,255,255,.95)" : "rgba(170,190,255,.4)", { ...R, y1 });
  if (P.tag) { // Sonnenfleck aus dem Fenster
    b.fillStyle = "rgba(255,255,255,.42)"; for (const s of [0, 1]) { b.beginPath(); zug(b, [[FEN - 160 + s * 118, FT + 26], [FEN - 54 + s * 118, FT + 26], [FEN - 150 + s * 134, FT + 170], [FEN - 272 + s * 134, FT + 170]]); b.closePath(); b.fill(); }
  }
  const sch = (x, r, a = 0.25) => { b.fillStyle = `rgba(${P.tag ? "150,80,10" : "4,8,44"},${a})`; b.beginPath(); b.ellipse(x, FT + 22, r, r * 0.1 + 5, 0, 0, TAU); b.fill(); };
  sch(SOF, 176, 0.35); sch(206, 54, 0.3); sch(1602, 54, 0.3); at(b, FEN, FT - 42, 0, 1, () => fenster(b, P, 214, 100));
  if (!P.tag) glow(b, 206, FT - 140, 230, "255,220,110", 0.6);
  at(b, 206, FT + 20, 0, 0.9, () => lampe(b, P)); at(b, 1602, FT + 20, 0, 1, () => pflanze(b, P)); at(b, SOF, FT + 24, 0, 1.12, () => { sofa(b, P, 300); if (P.tag) kissen(b, 92, -88, 0.2, P); });
  // Bild an der Wand: unten Berg, oben derselbe Berg
  at(b, 1106, FT - 118, P.tag ? -0.05 : 0.05, 1.25, () => { shape(b, box(-40, -32, 80, 64, 6), P.holz, INK, 5.5); inside(b, box(-31, -23, 62, 46, 3), () => { b.fillStyle = P.tag ? "#a8f0ee" : NACHTD; b.fillRect(-40, -40, 80, 80); shape(b, poly([[-34, 26], [-8, -12], [8, 8], [18, -4], [40, 26]]), P.tag ? GELBD : NACHTH, null); }); b.beginPath(); box(-31, -23, 62, 46, 3)(b); strich(b, 4, INK); });
}
/** Omas Tasse: gemütlich vor dem Bauch, beim Tor (k = 1) prostet sie über die Grenze hinweg allen zu */
function omasTasse(c, t, k) {
  const tx = mix(SOF - 40, SOF - 34, k), ty = mix(FT - 98, FT - 178, k); c.beginPath(); c.moveTo(SOF + 8, FT - 88); c.quadraticCurveTo(mix(SOF - 26, SOF - 36, k), mix(FT - 56, FT - 84, k), tx + 6, ty + 4); doppel(c, 12, GELB); at(c, tx, ty, -0.16 * k, mix(0.95, 1.6, k), () => tasse(c)); hand(c, tx + 4 + 6 * k, ty - 2 * k, 0.2, 0.7 + 0.15 * k);
  if (k < 0.5) { c.beginPath(); for (const x of [-46, -34]) { c.moveTo(SOF + x, FT - 134); c.quadraticCurveTo(SOF + x + 8 * Math.sin(t * 3), FT - 143, SOF + x, FT - 152); } strich(c, 4, "rgba(255,255,255,.75)"); return; }
  c.beginPath(); for (const a of [-0.75, 0, 0.75]) { c.moveTo(tx + Math.sin(a) * 62, ty - 20 - Math.cos(a) * 46); c.lineTo(tx + Math.sin(a) * 86, ty - 20 - Math.cos(a) * 68); } doppel(c, 5, "#fff", 8);
}
let jetzt = null;                                                                     // letzter Stand, für das gedrehte Zimmer im Tor-Moment
const arena = {
  bg(b, R) {
    b.lineJoin = b.lineCap = "round"; zimmer(b, R, TAG); kopfueber(b, BA, () => zimmer(b, R, DUNK));
    glow(b, M, 560, 620, "255,255,235", 0.5, 0.3); const w = R.x1 - R.x0;
    b.fillStyle = lin(b, BA, BA + 84, [[0, "rgba(60,235,215,.75)"], [1, "rgba(60,235,215,0)"]]); b.fillRect(R.x0, BA, w, 84); b.fillStyle = lin(b, BA - 96, BA, [[0, "rgba(40,220,220,0)"], [1, "rgba(40,200,230,.6)"]]); b.fillRect(R.x0, BA - 96, w, 96);
    b.fillStyle = lin(b, G + 20, R.y1, [[0, "rgba(150,80,0,0)"], [1, "rgba(150,80,0,.35)"]]); b.fillRect(R.x0, G + 20, w, R.y1 - G - 20);
  },
  mid(c, s) {
    jetzt = s; const t = s.t, g = s.goalT ?? 9, prost = g < 3 ? smooth((g - 0.92) / 0.16) : 0; glow(c, 206, 80, 130, "255,214,90", 0.95); kopfueber(c, BA, () => at(c, 206, FT + 20, 0, 0.9, () => lampe(c, DUNK)));
    // Oma sitzt oben, trinkt Tee und klopft mit dem Besen auf ihren Boden
    kopfueber(c, BA, () => {
      const kl = prost > 0 ? 0 : Math.max(0, Math.sin((t - 2) * 6 + 1.57)) ** 2, hub = -22 * (1 - kl); at(c, SOF + 34, FT - 40, 0, 0.84, () => oma(c, t));
      if (prost === 0) omasTasse(c, t, 0);
      const bx = SOF + 130, by = FT + 62 + hub; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 5, by - 182); doppel(c, 9, "#ffb04a"); at(c, bx + 5, by - 182, 0, 1, () => { shape(c, q => { q.moveTo(-12, 6); q.lineTo(12, 6); q.lineTo(26, -34); q.lineTo(-26, -34); q.closePath(); }, GELB, INK, 5); c.beginPath(); for (const x of [-13, 0, 13]) { c.moveTo(x * 0.6, -4); c.lineTo(x, -28); } strich(c, 3, GELBD); shape(c, box(-15, -2, 30, 11, 4), ROT, INK, 4.5); });
      c.beginPath(); c.moveTo(SOF + 60, FT - 88); c.quadraticCurveTo(SOF + 88, FT - 50 + hub * 0.3, bx, by - 118); doppel(c, 12, GELB); hand(c, bx, by - 118, 0.4, 0.8);
      if (kl > 0.25) { c.beginPath(); for (const [a, l] of [[-0.55, 1], [-0.05, 0.8], [3.2, 0.8], [3.7, 1]]) { c.moveTo(bx + Math.cos(a) * 24, FT + 64 + Math.sin(a) * 14); c.lineTo(bx + Math.cos(a) * (24 + 28 * l), FT + 64 + Math.sin(a) * (14 + 26 * l)); } doppel(c, 5, "#fff", 8); }
    });
    // Das Band: zwei Wellenkanten, darin treiben Lichtperlen
    const x0 = s.x0 - 20, x1 = s.x1 + 20, d = 15, W1 = (x, f) => Math.sin(x * 0.012 + t * 1.7 + f) * 5 + Math.sin(x * 0.027 - t * 1.1 + f) * 2.5, p = q => { for (let x = x0; x <= x1; x += 22) q.lineTo(x, BA - d + W1(x, 0)); for (let x = x1; x >= x0; x -= 22) q.lineTo(x, BA + d + W1(x, 2.4)); q.closePath(); };
    shape(c, p, lin(c, BA - 20, BA + 20, [[0, "#1cb9c8"], [0.5, "#7dfff0"], [1, "#1fd0bd"]]), INK, 6); c.beginPath(); for (let x = x0; x <= x1; x += 22) c.lineTo(x, BA + W1(x, 1.2) * 0.7); strich(c, 5, "rgba(255,255,255,.85)");
    for (let i = 0; i < 22; i++) { const [u, v] = streu(i + 2), f = i % 2 ? 1 : -1, q = (t * 0.22 + v) % 1, x = x0 + u * (x1 - x0); c.fillStyle = `rgba(${f > 0 ? "255,255,255" : "150,255,240"},${0.9 * (1 - q)})`; c.beginPath(); c.arc(x, BA + f * (20 + q * 62), 5 * (1 - q * 0.5), 0, TAU); c.fill(); }
    if (prost > 0) kopfueber(c, BA, () => omasTasse(c, t, prost)); glas(c, t);
    // Die Katze schaut dem Ball nach. Fällt ein Tor, kippt die Schwerkraft: Sie landet auf dem freien Polster neben Oma.
    const auf = g < 3 ? clamp((g - 0.52) / 0.4, 0, 1) : 0, b = s.view?.b || s.st?.b, KX = SOF + 10, KY = FT - 42, KO = SOF - 84, w = b ? Math.atan2(b.y - KY + 90, b.x - KX) : -0.8;
    if (auf <= 0) at(c, KX, KY, 0, 0.98, () => katze(c, "sitzt", KG, t, [Math.cos(w) * 1.5, Math.sin(w) * 1.5]));
    else if (auf < 1) { const q = auf * auf; at(c, mix(KX, KO, q), mix(KY - 40, 2 * BA - KY + 30, q), q * Math.PI, mix(0.98, 0.76, q), () => { c.translate(0, 40); if (q > 0.5) c.scale(-1, 1); katze(c, "schreck", KG, t); }); }
    else kopfueber(c, BA, () => at(c, KO, KY, 0, 0.76 + 0.1 * Math.sin((g - 0.92) * 20) * Math.exp(-(g - 0.92) * 8), () => katze(c, "sitzt", KG, t, [0.6, -1.2])));
  },
};
/** Goldfischglas genau auf der Grenze: das Wasser klebt oben und unten, der Fisch paddelt in der leeren Mitte */
function glas(c, t) {
  const r = 92; at(c, M, BA + Math.sin(t * 1.5) * 4, 0, 1, () => {
    glow(c, 0, 0, 170, "190,255,248", 0.75); const p = q => { q.moveTo(-42, -84); q.arc(0, 0, r, -2.04, -1.1, true); q.lineTo(42, 84); q.closePath(); };
    const kugel = q => { q.arc(0, 0, r, -1.1, 1.1); q.arc(0, 0, r, Math.PI - 1.1, Math.PI + 1.1); q.closePath(); };
    shape(c, kugel, "rgba(228,255,252,.72)", null);
    inside(c, kugel, () => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-100, s * 110); for (let x = -100; x <= 100; x += 10) c.lineTo(x, s * (40 + Math.sin(x * 0.055 + t * 3 * s) * 5)); c.lineTo(100, s * 110); c.closePath(); c.fillStyle = s < 0 ? "#3f6df0" : "#35c3f5"; c.fill(); strich(c, 5, "#fff"); c.beginPath(); c.moveTo(-100, s * 110); for (let x = -100; x <= 100; x += 10) c.lineTo(x, s * (56 + Math.sin(x * 0.05 - t * 2) * 4)); c.lineTo(100, s * 110); c.fillStyle = s < 0 ? "#2b4cc8" : "#1f9fe0"; c.fill(); shape(c, q => { q.moveTo(s * 34, s * 92); q.quadraticCurveTo(s * 22, s * 68, s * 34, s * 50); q.quadraticCurveTo(s * 46, s * 70, s * 42, s * 92); q.closePath(); }, "#46c57a", null); } });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = (t * 0.8 + i / 4 + (s > 0 ? 0.12 : 0)) % 1, x = [-26, 20, -4, 40][i] * s; shape(c, z => { const y = s * (18 + q * 22); z.moveTo(x, y - s * 9); z.quadraticCurveTo(x + 8, y + s * 4, x, y + s * 5); z.quadraticCurveTo(x - 8, y + s * 4, x, y - s * 9); }, s < 0 ? "#5b84ff" : "#4fd0fa", "#fff", 2); }
    // Fisch
    at(c, 0, Math.sin(t * 4) * 3, Math.sin(t * 3) * 0.08, 1.12, () => { const fl = Math.sin(t * 16); shape(c, q => { q.moveTo(-22, 0); q.quadraticCurveTo(-44, -26, -52, -18 + fl * 5); q.quadraticCurveTo(-44, 0, -52, 18 + fl * 5); q.quadraticCurveTo(-42, 24, -22, 0); }, "#ff8a2b", INK, 4.5); shape(c, q => { q.moveTo(-10, -16); q.quadraticCurveTo(0, -34, 14, -15); }, "#ff8a2b", INK, 4.5); shape(c, ell(0, 0, 31, 20), lin(c, -20, 20, [[0, "#ffb648"], [1, "#ff6d2a"]]), INK, 5); shape(c, q => { q.moveTo(-4, 6); q.lineTo(-18, 16 + fl * 9); q.lineTo(2, 13); q.closePath(); }, "#ffd07a", INK, 3.5); shape(c, ell(15, -5, 8.5), "#fff", INK, 3.5); c.fillStyle = INK; c.beginPath(); c.arc(17, -5, 3.8, 0, TAU); c.fill(); shape(c, ell(29, 6, 4, 5), "#7a1f2b", INK, 3); });
    c.beginPath(); c.arc(0, 0, r, -1.1, 1.1); c.moveTo(Math.cos(Math.PI - 1.1) * r, Math.sin(1.1) * r); c.arc(0, 0, r, Math.PI - 1.1, Math.PI + 1.1); strich(c, 13, INK); strich(c, 5, "#eafffb"); for (const s of [-1, 1]) shape(c, box(-50, s * 82 - 8, 100, 16, 8), "#d6fff8", INK, 5.5);
    c.beginPath(); c.arc(0, 0, r - 16, 3.5, 4.0); strich(c, 7, "rgba(255,255,255,.95)");
  });
}
// ---- Ballweg: unten wird er langsamer, ab dem Band fällt er nach oben und rollt an der Decke
const DECKE = -92, BR = 32, PX0 = M - 300, UB = 0.42;
const kurve = (a, b, e, d, p) => { const q = 1 - p; return q * q * q * a + 3 * q * q * p * b + 3 * q * p * p * e + p * p * p * d; };
function weg(u) {
  if (u < UB) { const p = u / UB; return [kurve(PX0 + 14, PX0 + 60, 682, 698, p), kurve(G - 124, 330, 230, BA, p)]; }
  if (u < 0.74) { const p = (u - UB) / (0.74 - UB); return [kurve(698, 726, 748, 950, p), kurve(BA, 10, DECKE, DECKE, p)]; }
  return [mix(950, 1372, (u - 0.74) / 0.26), DECKE];
}
const bU = t => clamp((((t - 2) / 3 + 0.9) % 1 + 1) % 1, 0, 1);
function hinten(c, s) {
  const t = s.t, u = bU(t), n = 160;
  // Flugspur aus Perlen: klein und durchsichtig am Kopf, groß am Ball, unten Sonne, oben Nacht
  let weit = 0; const P = []; for (let i = 0; i <= n; i++) { const [x, y] = weg(i / n * u); if (i) weit += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); P.push([x, y, weit]); }
  for (let d = 58, i = n; weit - d > 0; d += 32) { while (i > 1 && P[i - 1][2] > weit - d) i--; const A = P[i - 1], B = P[i], z = clamp((weit - d - A[2]) / (B[2] - A[2] || 1), 0, 1), x = mix(A[0], B[0], z), y = mix(A[1], B[1], z), k = 1 - d / weit, gr = 4.5 + 6.5 * k; if (Math.abs(y - BA) < 34) continue; c.save(); c.globalAlpha *= clamp(k * 2.4, 0, 1); shape(c, ell(x, y, gr), y < BA ? "#a9c2ff" : "#ff9f12", "#fff", 3); c.restore(); }
  // Spritzer, wo er das Band durchstößt: Tropfen unten fallen, Tropfen oben steigen
  if (u > UB) { const [x] = weg(UB), k = 1 - smooth((u - 0.92) / 0.08) * 0.3; at(c, x, BA, 0, k * 0.92, () => {
    glow(c, 0, 0, 90, "210,255,250", 0.9);
    for (const d of [-1, 1]) { for (const [a, l, b] of [[-0.8, 52, 17], [0.8, 52, 17], [-0.26, 82, 20], [0.34, 70, 19]]) at(c, a * 44, 0, d < 0 ? a : Math.PI - a, 1, () => { shape(c, q => { q.moveTo(-b, 0); q.quadraticCurveTo(-b * 0.3, -l * 0.35, -b * 0.26, -l * 0.66); q.quadraticCurveTo(-b * 0.7, -l * 0.86, 0, -l); q.quadraticCurveTo(b * 0.7, -l * 0.86, b * 0.26, -l * 0.66); q.quadraticCurveTo(b * 0.3, -l * 0.35, b, 0); q.closePath(); }, lin(c, -l, 0, [[0, TUEH], [0.6, TUE], [1, "#35dccd"]]), INK, 5); }); }
    shape(c, ell(0, 0, 62, 13), "#7dfff0", null); shape(c, ell(0, 0, 36, 6), "#fff", null);
    for (const [a, b, r] of [[-78, -46, 7], [-46, -82, 6], [54, -80, 7], [-80, 46, 7], [-44, 84, 7], [52, 82, 6]]) { const z = Math.sin(t * 4 + a) * 4; shape(c, q => { const e = Math.sign(b); q.moveTo(a, b + z - e * r * 1.9); q.quadraticCurveTo(a + r * 1.3, b + z + e * r, a, b + z + e * r); q.quadraticCurveTo(a - r * 1.3, b + z + e * r, a, b + z - e * r * 1.9); }, TUEH, INK, 4); } }); }
  // Dort oben ist jetzt der Boden: Schatten und Aufprallring frei an der Decke
  if (u > 0.66) { const k = smooth((u - 0.66) / 0.06), x = s.b.x, y = DECKE - BR - 4, z = 1 + Math.sin(t * 5) * 0.05; c.save(); c.globalAlpha *= k; c.beginPath(); c.ellipse(x, y, 84 * z, 19 * z, 0, 0, TAU); strich(c, 5, TUE); c.beginPath(); c.ellipse(x, y, 62, 13, 0, 0, TAU); strich(c, 5, "#e6fffb"); c.fillStyle = "rgba(4,8,44,.78)"; c.beginPath(); c.ellipse(x, y, 46, 10, 0, 0, TAU); c.fill(); c.restore(); }
  // Gegenstück zum blauen Pfeil (vorn): unter dem Band zieht es wie gewohnt nach unten
  { const k = smooth((s.b.y - 60) / -90); if (k > 0) at(c, s.b.x, PFM(1), 0, k, () => pfeil(c, 58, 88, PG, 7)); }
  // Staunstriche über den Köpfen
  c.beginPath(); for (const p of s.p) for (const a of [-0.3, 0, 0.3]) { if (p === s.p[0] && a > 0) continue; c.moveTo(p.x + Math.sin(a) * 104, p.y - Math.cos(a) * 104); c.lineTo(p.x + Math.sin(a) * 126, p.y - Math.cos(a) * 126); } doppel(c, 6, "#fff", 8);
}
const PFM = seite => BA + seite * 132;
/** Blauer Pfeil unter dem Ball: Hier oben fällt er nach oben (steht genau auf der Höhenmarke des Spiels) */
function vorn(c, s) { const k = smooth((s.b.y - 60) / -90); if (k > 0) at(c, s.b.x, Math.max(PFM(-1) - 6, s.b.y + 90), 0, k, () => c.scale(1, -1) || pfeil(c, 58, 88, PN.slice().reverse().map(([a, f]) => [1 - a, f]), 7)); }
const superbild = {
  zeit: 1, arena: "weltarena", chars: ["idee", "nala"],
  lage: t => ({ p: [{ x: M - 215, dir: 1, mood: "happy" }, { x: M + 330 + (t - 1) * 120, dir: 1, mood: "angry", kick: 0.4 }], b: { x: M + 250 + (t - 1) * 300, y: DECKE, a: t * 6, vx: 0, vy: 0 } }),
  hinten(c, s) {
    const t = s.t, zx = M + 590, b = s.b; K.schatten(c, b.x, 34, 0.3);
    const p = q => { q.moveTo(M - 200, 462); q.bezierCurveTo(M - 176, 180, M - 190, DECKE, M - 40, DECKE); q.lineTo(b.x, DECKE); }; c.beginPath(); p(c); strich(c, 40, "#fff"); strich(c, 30, INK); strich(c, 19, TUE); c.beginPath(); p(c); strich(c, 6, TUEH);
    c.fillStyle = "rgba(4,8,44,.55)"; c.beginPath(); c.ellipse(b.x, DECKE - 27, 34, 8, 0, 0, TAU); c.fill();
    c.setLineDash([2, 26]); c.beginPath(); c.moveTo(b.x + 40, DECKE); c.lineTo(zx - 40, DECKE); doppel(c, 11, "#fff", 8); c.setLineDash([]);
    const pu = 1 + Math.sin(t * 6) * 0.05; shape(c, ell(zx, G - 6, 118 * pu, 28 * pu), "rgba(18,28,86,.62)", INK, 7); shape(c, ell(zx, G - 6, 118 * pu, 28 * pu), null, TUE, 4); c.beginPath(); c.ellipse(zx, G - 6, 66 * pu, 15 * pu, 0, 0, TAU); strich(c, 4, TUE);
    at(c, zx, 200 + Math.sin(t * 6) * 8, 0, 1, () => pfeil(c, 150, 640, [[0, "#4a72f0"], [0.42, TUE], [0.6, GELB], [1, "#ff9d14"]], 10));
  },
  vorn() {},
};

// ---------- Schuh: Saugnapfstiefel ----------
const STI = c => { c.beginPath(); c.moveTo(-0.92, -0.72); c.lineTo(0.1, -0.72); c.quadraticCurveTo(0.14, -0.46, 0.42, -0.42); c.bezierCurveTo(1.1, -0.42, 1.7, -0.3, 1.72, 0.2); c.quadraticCurveTo(1.7, 0.36, 1.5, 0.36); c.lineTo(-0.78, 0.36); c.quadraticCurveTo(-1.02, 0.34, -1.0, 0.05); c.closePath(); };
const NAPF = (c, x, h, b) => { c.beginPath(); c.moveTo(x - 0.17, 0.3); c.lineTo(x + 0.17, 0.3); c.quadraticCurveTo(x + 0.13, 0.42 + h, x + b, 0.6 + h); c.quadraticCurveTo(x + b + 0.1, 0.72 + h, x + b - 0.04, 0.74 + h); c.lineTo(x - b + 0.04, 0.74 + h); c.quadraticCurveTo(x - b - 0.1, 0.72 + h, x - b, 0.6 + h); c.quadraticCurveTo(x - 0.13, 0.42 + h, x - 0.17, 0.3); c.closePath(); };
const SENK = (c, w) => { c.beginPath(); c.moveTo(0.4, -0.45); c.bezierCurveTo(0.42, -0.62, 0.62 + w, -0.72, 0.56 + w, -0.98); c.moveTo(0.62, -0.38); c.bezierCurveTo(0.8, -0.5, 0.86 - w, -0.62, 1.02 - w, -0.84); };
const schuh = {
  outline: s => [() => STI(s.c), () => NAPF(s.c, -0.5, 0.2, 0.48), () => NAPF(s.c, 0.98, 0.2, 0.56), () => SENK(s.c, 0)],
  draw(s, t, lw) {
    const c = s.c, T = t || 0, w = Math.sin(T * 5) * 0.05, z = 0.2 + Math.sin(T * 6) * 0.03, li = (q, col) => { c.lineWidth = q; c.strokeStyle = col; c.stroke(); };
    // Senkel stehen senkrecht nach oben
    SENK(c, w); li(0.12 + lw * 1.7, INK); li(0.12, CREME); for (const [x, y] of [[0.56 + w, -1.0], [1.02 - w, -0.86]]) { c.beginPath(); c.arc(x, y, 0.12, 0, TAU); li(lw * 1.6, INK); c.fillStyle = TUE; c.fill(); }
    for (const [x, b] of [[-0.5, 0.48], [0.98, 0.56]]) { NAPF(c, x, z, b); c.fillStyle = linX(c, x - b, x + b, [[0, TUED], [0.35, TUE], [0.6, "#6ff6e6"], [1, TUED]]); c.fill(); c.save(); NAPF(c, x, z, b); c.clip(); c.beginPath(); c.moveTo(x - b, 0.62 + z); c.quadraticCurveTo(x, 0.52 + z, x + b, 0.62 + z); li(lw * 0.55, TUED); c.beginPath(); c.moveTo(x - 0.2, 0.44); c.lineTo(x + 0.2, 0.44); li(lw * 0.5, TUED); c.restore(); NAPF(c, x, z, b); li(lw, INK); }
    STI(c); c.fillStyle = lin(c, -1, 0.4, [[0, GELBH], [0.4, GELB], [1, GELBD]]); c.fill(); c.save(); STI(c); c.clip();
    c.beginPath(); c.moveTo(-1.2, -1.2); c.lineTo(-0.26, -1.2); c.quadraticCurveTo(-0.28, -0.3, 0.2, 0.5); c.lineTo(-1.2, 0.5); c.closePath(); c.fillStyle = lin(c, -1, 0.4, [[0, "#4a63d6"], [0.5, NACHT], [1, NACHTD]]); c.fill(); c.beginPath(); c.moveTo(-0.26, -1.2); c.quadraticCurveTo(-0.28, -0.3, 0.2, 0.5); li(0.17 + lw * 1.1, INK); li(0.17, TUE);
    c.fillStyle = "#fff3b8"; c.beginPath(); c.arc(-0.66, -0.16, 0.17, 0, TAU); c.fill(); c.fillStyle = "#2f45aa"; c.beginPath(); c.arc(-0.58, -0.21, 0.145, 0, TAU); c.fill(); shape(c, star(-0.76, -0.44, 0.1, 0.04, 4), "#dfe6ff", null); c.fillStyle = "#fff"; c.beginPath(); c.arc(1.0, 0.0, 0.15, 0, TAU); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.moveTo(1.0 + Math.cos(a) * 0.2, Math.sin(a) * 0.2); c.lineTo(1.0 + Math.cos(a + 0.2) * 0.3, Math.sin(a + 0.2) * 0.3); c.lineTo(1.0 + Math.cos(a + 0.4) * 0.2, Math.sin(a + 0.4) * 0.2); } c.fill(); c.beginPath(); c.moveTo(0.56, -0.3); c.quadraticCurveTo(1.1, -0.28, 1.4, -0.12); li(0.07, "rgba(255,255,255,.8)"); c.restore();
    c.beginPath(); c.moveTo(0.22, -0.36); c.lineTo(0.44, -0.54); c.moveTo(0.46, -0.28); c.lineTo(0.66, -0.46); li(0.1 + lw, INK); li(0.1, CREME); STI(c); li(lw, INK);
    c.beginPath(); c.roundRect(-1.04, -0.86, 1.24, 0.26, 0.12); c.fillStyle = TUE; c.fill(); li(lw, INK);
  },
};

// ---------- Ball: halb Tag, halb Nacht, dazwischen das Band; je Hälfte ein Zeichen (Sonne, Mond) ----------
const ball = { shade: 0.4, draw(c, r, s) {
  c.save(); c.rotate(s.a || 0); c.lineJoin = c.lineCap = "round"; c.fillStyle = lin(c, -r, 0, [[0, "#1b2c86"], [1, "#3550c6"]]); c.fillRect(-r, -r, 2 * r, r); c.fillStyle = lin(c, 0, r, [[0, "#ffdf4a"], [1, "#ffbb14"]]); c.fillRect(-r, 0, 2 * r, r);
  c.save(); c.beginPath(); c.rect(-r, -r, 2 * r, r); c.clip(); c.fillStyle = "#fff6cf"; c.beginPath(); c.arc(-r * 0.03, -r * 0.58, r * 0.24, 0, TAU); c.fill(); c.fillStyle = "#26399c"; c.beginPath(); c.arc(r * 0.09, -r * 0.65, r * 0.2, 0, TAU); c.fill(); c.restore();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(0, r * 0.58, r * 0.15, 0, TAU); c.fill(); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.moveTo(Math.cos(a) * r * 0.22, r * 0.58 + Math.sin(a) * r * 0.22); c.lineTo(Math.cos(a) * r * 0.29, r * 0.58 + Math.sin(a) * r * 0.29); } strich(c, r * 0.075, "#fff");
  c.fillStyle = INK; c.fillRect(-r, -r * 0.27, 2 * r, r * 0.54); c.fillStyle = TUE; c.fillRect(-r, -r * 0.185, 2 * r, r * 0.37); c.fillStyle = TUEH; c.fillRect(-r, -r * 0.12, 2 * r, r * 0.09); c.restore();
} };

// ---------- Häuser (Fuß bei 0,0) ----------
const HT = { w: ["#ffd75a", "#ffe9a4", "#ffc23a"], d: ["#f08a24", "#ff7d56", "#e2a01e"], f: "#7fd9e2", rand: INK, tuer: "#c46a1e" }, HN = { w: ["#2f459f", "#263887", "#3c54b8"], d: ["#6352cf", "#1b2a72", "#4c68dc"], f: "#ffdf6a", rand: INK, tuer: "#171f5e" };
/** art: 0 Spitzdach, 1 Treppengiebel, 2 Kuppel, 3 Walmdach */
function haus(c, w, h, art, P, k, { lw = 6, licht = () => true, n = 2 } = {}) {
  const wand = P.w[k % 3], dach = P.d[k % 3], dh = [w * 0.62, w * 0.56, w * 0.5, w * 0.42][art];
  shape(c, box(-w / 2, -h, w, h + 4, 0), linX(c, -w / 2, w / 2, [[0, K.shade(wand, 0.16)], [0.55, wand], [1, K.shade(wand, -0.14)]]), P.rand, lw);
  if (art !== 2) { const sx = w * 0.24; shape(c, box(sx - w * 0.07, -h - dh * 0.86, w * 0.14, dh * 0.6, 2), wand, P.rand, lw * 0.85); shape(c, box(sx - w * 0.1, -h - dh * 0.92, w * 0.2, w * 0.07, 2), TUE, P.rand, lw * 0.7); }
  if (art === 0) shape(c, poly([[-w * 0.6, -h], [0, -h - dh], [w * 0.6, -h]]), dach, P.rand, lw);
  if (art === 1) { const T = []; for (let i = 0; i < 4; i++) { T.push([-w / 2 + i * w * 0.14, -h - i * dh / 4], [-w / 2 + i * w * 0.14, -h - (i + 1) * dh / 4]); } const T2 = [...T, ...[...T].reverse().map(([x, y]) => [-x, y])]; shape(c, poly(T2), dach, P.rand, lw); }
  if (art === 2) { c.beginPath(); c.moveTo(0, -h - dh); c.lineTo(0, -h - dh * 1.5); doppel(c, lw * 0.7, GELB, lw); shape(c, poly([[0, -h - dh * 1.5], [w * 0.24, -h - dh * 1.38], [0, -h - dh * 1.25]]), TUE, P.rand, lw * 0.7); shape(c, q => { q.moveTo(-w * 0.52, -h); q.bezierCurveTo(-w * 0.52, -h - dh * 1.3, w * 0.52, -h - dh * 1.3, w * 0.52, -h); q.closePath(); }, dach, P.rand, lw); }
  if (art === 3) shape(c, poly([[-w * 0.6, -h], [-w * 0.34, -h - dh], [w * 0.34, -h - dh], [w * 0.6, -h]]), dach, P.rand, lw);
  c.beginPath(); c.moveTo(-w * 0.3, -h - dh * 0.3); c.lineTo(-w * 0.12, -h - dh * 0.3); c.moveTo(w * 0.02, -h - dh * 0.5); c.lineTo(w * 0.16, -h - dh * 0.5); strich(c, lw * 0.6, "rgba(255,255,255,.35)");
  const fb = w / (n * 2 + 1), rows = Math.floor((h - fb * 0.4) / (fb * 2)); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const x = -w / 2 + fb * (1 + i * 2), y = -h + fb * 0.65 + j * fb * 2, an = licht(i + j * n); if (an && P === HN) glow(c, x + fb / 2, y + fb * 0.65, fb * 1.5, "255,215,100", 0.55); shape(c, box(x, y, fb, fb * 1.3, [fb * 0.4, fb * 0.4, 2, 2]), an ? P.f : NACHTD, P.rand, lw * 0.7); if (fb > 12) { c.beginPath(); c.moveTo(x + fb / 2, y); c.lineTo(x + fb / 2, y + fb * 1.3); c.moveTo(x, y + fb * 0.7); c.lineTo(x + fb, y + fb * 0.7); strich(c, lw * 0.4, P.rand); } }
}

// ---------- Rahmen: runder Himmel, zwei Häuser tauschen die Plätze ----------
function rahmen(c, f, x, y, r, t, lw, layer) {
  if (layer !== "back") return;
  const R = r * 1.55, I = r * 1.03, dreh = -0.86 + (t - 1.3) * 0.35; c.save(); c.translate(x, y);
  // Häuser stehen radial: das obere (egal welches) macht Licht
  for (const k of [0, 1]) { const a = dreh + k * Math.PI, ob = Math.sin(a) < 0; at(c, Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95, a + Math.PI / 2, 1, () => { const b = r * 0.66; c.beginPath(); zug(c, [[-b * 0.5, 4], [-b * 0.5, -b * 0.88], [-b * 0.62, -b * 0.88], [0, -b * 1.52], [b * 0.62, -b * 0.88], [b * 0.5, -b * 0.88], [b * 0.5, 4]]); c.closePath(); strich(c, lw * 4.6, "#fff"); if (ob) glow(c, 0, -b * 0.5, r * 0.75, "255,220,110", 0.8); haus(c, b, b * 0.88, 0, ob ? HN : HT, k ? 0 : 2, { lw: lw * 0.95, n: 1, licht: () => true }); }); }
  shape(c, ell(0, 0, R), null, "#fff", lw * 4.4); shape(c, ell(0, 0, R), "#b8702c", INK, lw * 1.9); c.beginPath(); c.arc(0, 0, R - lw * 1.7, 0, TAU); strich(c, lw * 0.8, "#e9a556");
  inside(c, ell(0, 0, R - lw * 2.4), () => {
    c.fillStyle = lin(c, -R, 0, [[0, NACHTD], [1, "#3551c2"]]); c.fillRect(-R, -R, 2 * R, R); c.fillStyle = lin(c, 0, R, [[0, "#ffe685"], [1, "#ffc21f"]]); c.fillRect(-R, 0, 2 * R, R);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105), k = 1.25 + (i % 3 - 1) * 0.08; funkel(c, Math.cos(a) * r * k * 1.05, Math.sin(a) * r * k * 1.05, r * (0.07 + (i % 2) * 0.045 + 0.02 * Math.sin(t * 2 + i)), i % 2 ? "#fff6c8" : "#fff"); }
    for (const [a, q] of [[0.42, 0.3], [1.12, 0.26], [1.95, 0.28], [2.7, 0.3]]) wolke(c, Math.cos(a) * r * 1.31, Math.sin(a) * r * 1.31, q * r / 52, "#fff", null);
    c.fillStyle = INK; c.fillRect(-R, -r * 0.13, 2 * R, r * 0.26); c.fillStyle = TUE; c.fillRect(-R, -r * 0.085, 2 * R, r * 0.17); c.fillStyle = TUEH; c.fillRect(-R, -r * 0.05, 2 * R, r * 0.04);
  });
  c.beginPath(); c.arc(0, 0, R - lw * 2.4, 0, TAU); strich(c, lw * 0.7, INK); shape(c, ell(0, 0, I), lin(c, -r, r, [[0, "#d7fffa"], [1, "#fff3bf"]]), INK, lw * 1.2); c.beginPath(); c.arc(0, 0, I, 0, TAU); strich(c, lw * 0.6, "#e9a556"); c.restore();
}

// ---------- Toranimation ----------
/** Lichtschalter, 320 hoch; k: 0 Pfeil ab, 1 Pfeil auf */
function schalter(c, k, stoss) {
  at(c, 0, 0, stoss, 1, () => {
    shape(c, box(-88, -320, 176, 312, 30), null, "#fff", 18); shape(c, box(-70, -14, 140, 18, 7), TUED, INK, 6); shape(c, box(-86, -318, 172, 308, 28), linX(c, -86, 86, [[0, "#fffdf2"], [0.7, CREME], [1, "#e9d9a8"]]), INK, 8);
    for (const y of [-296, -32]) { shape(c, ell(0, y, 9), "#d8c78e", INK, 4); at(c, 0, y, k * 2 + 0.5, 1, () => { c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); strich(c, 3.5, INK); }); }
    const q = box(-60, -278, 120, 228, 18); shape(c, q, k < 0.5 ? GELB : NACHT, INK, 8); inside(c, q, () => { const yy = -164; c.fillStyle = lin(c, -278, -50, k < 0.5 ? [[0, "#fff0a6"], [0.49, GELB], [0.51, "#f8b51e"], [1, "#dd8a0e"]] : [[0, "#0f1a55"], [0.49, "#22358c"], [0.51, "#3f5bd0"], [1, "#7f9bff"]]); c.fillRect(-60, -278, 120, 228); c.fillStyle = "rgba(10,18,48,.28)"; if (k < 0.5) c.fillRect(-60, -64, 120, 16); else c.fillRect(-60, -278, 120, 16); c.beginPath(); c.moveTo(-60, yy); c.lineTo(60, yy); strich(c, 3, "rgba(10,18,48,.35)"); });
    c.beginPath(); q(c); strich(c, 7, INK); at(c, 0, -164, k * Math.PI, 1, () => pfeil(c, 92, 158, k < 0.5 ? [[0, "#fff"], [1, "#dff8ff"]] : [[0, TUEH], [1, TUE]], 7));
  });
}
/** Dinge, die nach oben fallen: Fuß bei 0,0 */
const DING = {
  fahne: c => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -128); doppel(c, 8, CREME); shape(c, poly([[4, -128], [62, -106], [4, -82]]), ROT, INK, 5); },
  stuhl: c => { c.beginPath(); for (const [a, b] of [[-26, -30], [26, 30]]) { c.moveTo(a, -46); c.lineTo(b, 0); } c.moveTo(-26, -46); c.lineTo(-32, -112); doppel(c, 9, NACHTH); shape(c, box(-34, -56, 68, 14, 6), TUE, INK, 5); shape(c, box(-42, -118, 18, 44, 7), TUE, INK, 5); },
  paket: c => { shape(c, box(-24, -46, 48, 46, 6), GELB, INK, 5); c.fillStyle = TUE; c.fillRect(-6, -43, 12, 40); shape(c, q => { q.moveTo(0, -46); q.quadraticCurveTo(-26, -70, -20, -48); q.quadraticCurveTo(0, -44, 20, -48); q.quadraticCurveTo(26, -70, 0, -46); }, TUE, INK, 4); },
};
// Ding, Ort im Tageszimmer, Größe, Taumeln, Landeplatz auf Omas Boden
const DINGE = [["stuhl", 560, 1.25, -1.2, 1480, G - 10, 0.06], ["paket", 712, 1.2, 1.1, 1330, G - 4, -0.05], ["fahne", 838, 1.1, 0.9, 1180, G - 14, 0.08]];
/** im gedrehten Zimmer zeichnen: Omas Boden ist unten, der Bodenstrich liegt wieder auf G */
const drin = (c, fn) => { c.save(); c.translate(W, 2 * BA); c.rotate(Math.PI); fn(); c.restore(); };
const OBENG = 2 * BA - G, DREH = 0.88, RAUM = { x0: -160, x1: W + 160, y0: -490, y1: 760 };
/** Tor hängt nach der Drehung an der Decke; einfache Fassung des Spieltors */
function gestell(c) {
  const N = q => { q.moveTo(-60, 415); q.lineTo(112, 415); q.lineTo(134, 368); q.lineTo(134, 596); q.lineTo(112, G); q.lineTo(-60, G); q.closePath(); };
  inside(c, N, () => { c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(-80, 360, 240, 290); c.beginPath(); for (let i = -14; i < 30; i++) { c.moveTo(-60 + i * 15, 360); c.lineTo(-60 + i * 15 + 160, 650); c.moveTo(-60 + i * 15 + 160, 360); c.lineTo(-60 + i * 15, 650); } strich(c, 1.6, "rgba(255,255,255,.7)"); });
  c.beginPath(); zug(c, [[-60, 368], [134, 368], [134, 596], [112, G]]); doppel(c, 6, "#b9c0d8", 6); c.beginPath(); zug(c, [[112, 415], [134, 368]]); doppel(c, 6, "#b9c0d8", 6); c.beginPath(); zug(c, [[-60, 415], [112, 415], [112, G]]); doppel(c, 11, "#eef1fb", 7);
}
const tor = {
  name: "Schalter umgelegt", satz: "Ein Schalter kippt die Schwerkraft, und alle purzeln zu Oma an den Kaffeetisch.", momente: [0.47, 0.71, 1.32], probe: { pos: [430, 700] },
  szene: {
    dur: K.ENDE, still: 1.32, hoch: 385, ball: true, react: { opp: ["wegO", 0], me: ["wegM", 0] },
    reaktionen: { wegO: () => ({ sc: 0.001, dy: 6000, feet: true }), wegM: () => ({ sc: 0.001, dy: 6000, feet: true }) },
    back(c, s, a) { einmal(s, "klick", 0.52, () => { a.shake(18); }); if (s.t < DREH) ablauf(c, s); },
    // Das ganze Bild dreht sich um 180 Grad: Jetzt sitzt Oma richtig herum
    front(c, s) {
      if (s.t < DREH) return; const p = smooth((s.t - DREH) / 0.24) * Math.PI, z = Math.max(1, (Math.abs(Math.sin(p)) * 900 + Math.abs(Math.cos(p)) * 590) / 612);
      c.save(); c.lineJoin = c.lineCap = "round"; c.globalAlpha *= aus(s, 0.14); c.translate(M, BA); c.rotate(p * s.dir * -1); c.scale(z, z); c.translate(-M, -BA);
      blit(c, K.layer("kopfueber-raum", RAUM.x0, RAUM.y0, RAUM.x1, RAUM.y1, b => arena.bg(b, RAUM)));
      arena.mid(c, { ...jetzt, t: jetzt?.t ?? 2, x0: RAUM.x0, x1: RAUM.x1, goalT: s.t });
      gestell(c); c.save(); c.translate(W, 0); c.scale(-1, 1); gestell(c); c.restore(); ablauf(c, s); c.restore();
    },
  },
};
/** Alles, was beim Tor passiert. Gedacht für das rechte Tor, fürs linke gespiegelt; gelandet wird in Koordinaten von „drin“ */
function ablauf(c, s) {
  const t = s.t, k = smooth((t - 0.52) / 0.08), li = s.dir > 0, ort = x => (li ? W - x : x), XM = ort(s.pos[s.i]), XG = ort(s.pos[1 - s.i]), SX = 1523, sg = Math.min(1, s.gr), r = 54;
  c.save(); c.lineJoin = c.lineCap = "round"; if (li) { c.translate(W, 0); c.scale(-1, 1); }
  const da = back(t / 0.16), gast = back((t - 0.98) / 0.14), faellt = (t0, d = 0.44) => clamp((t - t0) / d, 0, 1), huepf = t0 => (t > t0 ? Math.abs(Math.sin((t - t0) * 13)) * 26 * Math.exp(-(t - t0) * 9) : 0);
  // die Schatten bleiben am Boden liegen
  for (const [, x] of DINGE) K.schatten(c, x, 42, 0.3, G + 2); if (t > 0.55) { K.schatten(c, XM, 50, 0.28, G + 2); K.schatten(c, XG, 50, 0.28, G + 2); }
  // Druckwelle der kippenden Schwerkraft, läuft nach oben
  if (t > 0.52 && t < 0.95) for (const d of [0, 0.09]) { const q = clamp((t - 0.52 - d) / 0.32, 0, 1); if (q <= 0 || q >= 1) continue; c.save(); c.globalAlpha *= 1 - q; c.beginPath(); c.arc(SX, G - 164, 70 + eo(q) * 560, Math.PI * 1.02, Math.PI * 1.98); strich(c, 24 * (1 - q) + 4, TUE); c.restore(); }
  K.schatten(c, SX, 104, 0.3, G + 3); at(c, SX, G, 0, (da > 0 ? da : 0.01) * sg, () => schalter(c, k, t > 0.3 ? Math.sin((t - 0.3) * 46) * 0.05 * Math.exp(-(t - 0.3) * 9) : 0));
  if (t > 0.58 && t < 0.95) { const f = faellt(0.55) ** 2; c.beginPath(); for (const x of [560, 712, XG, XM]) for (const d of [-26, 0, 26]) { const y = G - f * 960 + 70 + Math.abs(d) * 0.5; if (y > G) continue; c.moveTo(x + d, y); c.lineTo(x + d, Math.min(G, y + 60)); } strich(c, 6, "rgba(255,255,255,.85)"); }
  const kx = SX - 74 * sg, ky = G - 34, gu = smooth(faellt(0.56, 0.5)), schw = t > 1 ? Math.sin((t - 1) * 7) * 0.1 : 0, FX = li ? 150 : 352, FY = 236 + (t > 1.04 ? Math.sin((t - 1.04) * 16) * 26 * Math.exp(-(t - 1.04) * 6) : 0);
  drin(c, () => {
    const bunt = i => [GELB, TUE, "#8fa6ff", ROT, "#fff"][i % 5];
    for (let i = 0; i < 30; i++) { const [u, v] = streu(i + 5), q = faellt(0.55 + v * 0.1, 0.5); if (q <= 0) continue; const y1 = FT + 40 + ((i * 37) % 100) / 100 * 350; at(c, 200 + u * 1180, mix(OBENG, y1, q * q), u * 9 + (q < 1 ? t * 6 : 3.3), 1, () => { c.scale(1, q < 1 ? 1 : 0.55); c.fillStyle = bunt(i); c.fillRect(-9, -5, 18, 10); }); }
    if (t > 0.96) { const g = smooth((t - 0.96) / 0.15); glow(c, 640, 520, 460, "255,222,150", 0.55 * g, 0.5); }
    // Dinge landen auf Omas Boden
    for (const [i, [n, x, tz, dr, x1, y1, rot]] of DINGE.entries()) { const t0 = 0.55 + i * 0.02, q = faellt(t0), w = q * q; if (q === 1) K.schatten(c, x1, 44, 0.5, y1 + 2); at(c, mix(W - x, x1, w), mix(OBENG, y1, w) - huepf(t0 + 0.44), mix(Math.PI + dr * Math.sin(q * 3), rot, w), tz, () => DING[n](c)); }
    // Kaffeetisch, Tasse, Kuchen
    if (t > 0.98) { K.schatten(c, TX, 150, 0.5, G + 6); at(c, TX, G, 0, Math.max(0.01, gast), () => tisch(c)); at(c, TX - 92, G - 112, 0, 1.12 * Math.max(0.01, gast), () => { teller(c, 52); at(c, 0, -5, 0, 1, () => kuchen(c)); }); at(c, TASS, G - 110, 0, 2.3 * Math.max(0.01, gast), () => { shape(c, ell(0, 1, 27, 5), "#fff", INK, 3); tasse(c); }); }
    // Schützin fällt, dreht sich und steht aufrecht neben dem Tisch
    const q = faellt(0.55, 0.42), w = q * q, hr = mix(r, 76, w), hx = mix(W - XM, HX, smooth((t - 0.7) / 0.27)), hy = mix(OBENG + r, G - 76 * 1.66, w) - huepf(0.97) * 0.6; if (q === 1) K.schatten(c, HX, 70, 0.5, G + 3);
    if (t > 1.0) giessen(c, t, clamp(gast, 0, 1.1));
    at(c, hx, hy, Math.PI * (1 - smooth(q)), 1, () => { K.drawHead(c, s.ch, 0, 0, hr, { dir: q > 0.5 ? -1 : 1, mood: "happy", aufrecht: true, t: 1 }); K.drawWornShoe(c, "weltschuh", 0, hr * mix(1.05, 1.36, w), hr * 0.38, q > 0.5 ? -1 : 1, s.col, 0, t); });
    if (t > 1.0) arm(c, clamp(gast, 0, 1));
    // Gegner baumelt am eigenen Schnürsenkel, der am Schalter festgeknotet ist, direkt über dem Kuchen
    const x0 = W - kx, y0 = 2 * BA - ky, gx = mix(W - XG, FX, smooth((t - 0.66) / 0.36)), gf = mix(OBENG, FY, gu);
    if (gu > 0) { c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + (gx - x0) * 0.2, mix(y0 - 20, y0 + 190, gu), gx + mix(60, 0, gu), gf - mix(-30, 190, gu), gx, gf); strich(c, 19, "#fff"); doppel(c, 6, ROT, 7); for (const e of [-1, 1]) shape(c, ell(x0 + e * 13, y0 + 5, 14, 9, -e * 0.6), ROT, INK, 4.5); shape(c, ell(x0, y0, 7), ROT, INK, 4.5); }
    const GR = mix(r, 66, gu); at(c, gx, gf, Math.PI + schw, 1, () => at(c, 0, -GR * 1.3, 0, 1, () => { K.drawHead(c, s.gegner, 0, 0, GR, { dir: gu > 0.6 ? -1 : 1, mood: t < 0.55 || gu > 0.9 ? "" : "sad", look: gu > 0.9 ? -2.2 : gu > 0 ? -1.6 : 0, t }); K.drawWornShoe(c, undefined, 0, GR * 1.02, GR * 0.4, gu > 0.6 ? -1 : 1, K.COL.p2, 0.25 * gu, t); }));
    // Ball zuletzt: knallt gegen den Schalter, fällt hinauf und rollt unter Omas Sofa aus
    const bq = clamp((t - 0.16) / 0.18, 0, 1), W1 = (x, y) => [W - x, 2 * BA - y], ziel = [SX - 78, G - 190], ruh = [SX - 124, G - 34]; let bx, by;
    if (t < 0.34) [bx, by] = W1(mix(XM + 40, ziel[0], bq), mix(G - 80, ziel[1], bq) - Math.sin(bq * Math.PI) * 40); else if (t < 0.56) { const p = clamp((t - 0.34) / 0.2, 0, 1); [bx, by] = W1(mix(ziel[0], ruh[0], eo(p)), mix(ziel[1], ruh[1], p * p)); } else { const p = faellt(0.56), [a, b] = W1(...ruh); bx = mix(a, BX, smooth((t - 0.7) / 0.5)); by = mix(b, G - 32, p * p) - huepf(1.0); if (p === 1) K.schatten(c, bx, 34, 0.5, G + 2); }
    if (t > 0.32 && t < 0.51) { const [x, y] = W1(ziel[0] + 8, ziel[1]), z = 1 + (t - 0.32) * 1.2; shape(c, star(x, y, 78 * z, 38 * z, 9, 0.3), "#fff", INK, 7); shape(c, star(x, y, 52 * z, 24 * z, 9, 0.3), GELB, null); }
    if (t > 0.08) { if (bq > 0.1 && t < 0.34) { c.beginPath(); for (const y of [-14, 0, 14]) { c.moveTo(bx + 40, by - y * 0.8); c.lineTo(bx + 100 + 30 * (y === 0), by - y * 1.4 - 18); } doppel(c, 6, "#fff", 7); } K.drawBall(c, "weltball", bx, by, 32, Math.PI + t * 7 * (1 - smooth((t - 0.9) / 0.3)) + 0.3, 1, null, { t }); }
  });
  c.restore();
}
// ---- Kaffeetafel auf Omas Boden (Koordinaten von „drin“)
const TX = 470, TASS = 562, HX = 838, BX = 1010;
/** runder Tisch, Fuß bei 0,0, Platte auf -112 */
function tisch(c) {
  shape(c, box(-13, -80, 26, 74, 4), TAG.holz, INK, 6); shape(c, q => { q.moveTo(-62, 2); q.quadraticCurveTo(-50, -20, 0, -22); q.quadraticCurveTo(50, -20, 62, 2); q.closePath(); }, TAG.holz, INK, 6);
  const D = q => { q.moveTo(-166, -108); q.lineTo(-172, -58); for (let i = 0; i < 8; i++) { const x = -172 + i * 43; q.quadraticCurveTo(x + 21.5, -34, x + 43, -58); } q.lineTo(166, -108); q.closePath(); };
  shape(c, D, lin(c, -110, -40, [[0, "#fff"], [1, "#ffe9b0"]]), INK, 6); inside(c, D, () => { c.fillStyle = TUE; c.fillRect(-190, -74, 380, 9); }); shape(c, ell(0, -110, 168, 20), CREME, INK, 6);
}
const KAN = [712, 428, -0.62, 1.55];
/** Kanne gekippt über der Tasse, schmaler Strahl, Tropfen fallen hinein */
function giessen(c, t, k) {
  const fl = smooth((t - 1.08) / 0.1), x0 = 584, y0 = 398, x1 = TASS - 2, y1 = G - 176;
  if (fl > 0) { const ye = mix(y0, y1, fl), S = q => { q.moveTo(x0, y0); q.quadraticCurveTo(x1, y0 + 4, x1, ye); }; c.beginPath(); S(c); strich(c, 19, INK); strich(c, 11, "#ff9a35"); c.beginPath(); S(c); strich(c, 3.5, "#ffe0a0"); c.beginPath(); c.ellipse(x1 + 2, y1 + 2, 25, 6, 0, 0, TAU); strich(c, 4.5, "#ffd79a");
    for (const [dx, h, g] of [[-34, 16, 7], [30, 30, 6], [-24, 42, 5]]) shape(c, q => { const x = x1 + dx, y = y1 - h; q.moveTo(x, y - g * 2); q.quadraticCurveTo(x + g * 1.5, y + g, x, y + g); q.quadraticCurveTo(x - g * 1.5, y + g, x, y - g * 2); }, "#ff9a35", INK, 4); }
  at(c, KAN[0], KAN[1], KAN[2], KAN[3] * Math.max(0.01, k), () => { c.scale(-1, 1); kanne(c); });
}
/** Tildas Arm setzt seitlich an der Wange an und greift den Henkel */
function arm(c, k) { const x = mix(770, 748, k), y = mix(520, 352, k); c.beginPath(); c.moveTo(772, 522); c.quadraticCurveTo(728, 500, x, y); strich(c, 28, "#fff"); doppel(c, 13, NACHTH); hand(c, x, y, -0.5, 1.25); }

// ---------- Startseite: zwei Städte ----------
const HL = [[56, 176, 214, 0, 0], [196, 132, 146, 3, 1], [310, 104, 172, 1, 2], [404, 92, 84, 0, 0], [500, 104, 58, 2, 1], [780, 104, 58, 3, 2], [880, 96, 92, 1, 0], [984, 118, 158, 2, 1], [1104, 150, 92, 3, 2], [1238, 140, 226, 0, 0]], FL = [[120, 90, 250, 2, 1], [256, 80, 250, 0, 2], [370, 70, 200, 0, 0], [460, 80, 150, 1, 1], [600, 90, 104, 0, 2], [690, 80, 120, 1, 0], [830, 74, 160, 0, 1], [936, 84, 236, 0, 2], [1050, 80, 232, 1, 0], [1172, 90, 260, 0, 1]];
function stadt(c, P, t) {
  c.save(); c.globalAlpha = P === HT ? 0.55 : 0.6; for (const [x, w, h, a, k] of FL) at(c, x, 720, 0, 1, () => haus(c, w, h, a, P === HT ? { ...HT, w: ["#ffe69a", "#ffeeb8", "#ffdf86"], d: ["#ffc46a", "#ffb878", "#f7cd6c"], f: "#fff6d4", rand: "#d99a3c" } : { ...HN, w: ["#24378f", "#2a3f9c", "#203184"], d: ["#1b2a78", "#30479f", "#1f2f86"], rand: "#111a55" }, k, { lw: 4, licht: i => i % 3 !== 1 })); c.restore();
  for (const [x, w, h, a, k] of HL) at(c, x, 724, 0, 1, () => haus(c, w, h, a, P, k, { lw: 6.5, licht: i => P === HT || (i * 7 + k * 3 + Math.floor(x)) % 4 !== 0 }));
}
/** Figur bis zur Hüfte: Kopf frei, zwei Arme außen herum zum Tellerrand (hx, hy) */
function mensch(c, haut, hemd, haar, t, art, hx, hy) {
  shape(c, q => { q.moveTo(-34, 6); q.bezierCurveTo(-38, -42, -26, -56, 0, -56); q.bezierCurveTo(26, -56, 38, -42, 34, 6); q.closePath(); }, hemd, INK, 6);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 26, -38); c.bezierCurveTo(s * 66, -48, s * (hx + 22), hy + 62, s * hx, hy); doppel(c, 14, hemd, 10); }
  if (art) for (const s of [-1, 1]) shape(c, ell(s * 32, -84, 12, 17, -s * 0.3), haar, INK, 5);
  shape(c, ell(0, -80, 33, 31), haut, INK, 6);
  if (art) shape(c, q => { q.moveTo(-34, -78); q.bezierCurveTo(-36, -124, 36, -124, 34, -78); q.quadraticCurveTo(22, -98, 0, -98); q.quadraticCurveTo(-22, -98, -34, -78); q.closePath(); }, haar, INK, 5); else shape(c, q => { q.moveTo(-34, -76); q.quadraticCurveTo(-40, -118, 2, -116); q.quadraticCurveTo(40, -116, 34, -78); q.quadraticCurveTo(14, -100, -8, -96); q.quadraticCurveTo(-26, -94, -34, -76); q.closePath(); }, haar, INK, 5);
  for (const s of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.ellipse(s * 11, -78, 4.4, 5.6, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,95,95,.45)"; c.beginPath(); c.arc(s * 20, -68, 5, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, -72, 10, 0.25, Math.PI - 0.25); strich(c, 4.4, INK);
}
/** Hand am Tellerrand: Daumen oben, Finger unten */
const griff = (c, x, y, haut, s) => { shape(c, ell(x, y, 12, 11), haut, INK, 5); shape(c, ell(x - s * 9, y - 5, 8, 5), haut, INK, 4); };
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round"; const H = 360;
  c.fillStyle = lin(c, H, 720, [[0, "#d2fff0"], [0.3, "#fff6cf"], [1, "#ffdf7c"]]); c.fillRect(0, H, 1280, 360); c.fillStyle = lin(c, 0, H, [[0, "#0c1348"], [0.7, "#24389a"], [1, "#2f7fc0"]]); c.fillRect(0, 0, 1280, H);
  for (let i = 0; i < 60; i++) { const [u, v] = streu(i + 1); funkel(c, u * 1280, 90 + v * 240, 2.5 + (i % 4) * 1.6 + Math.sin(t * 2 + i), i % 3 ? "#cfdcff" : "#fff3b0"); }
  // Lichtkreis hinter Tilda, halb Mond, halb Sonne
  inside(c, box(0, 0, 1280, H, 0), () => { glow(c, 640, H, 400, "150,180,255", 0.9); shape(c, ell(640, H, 226), "#5a78e6", null); shape(c, ell(640, H, 200), "#a9bfff", null); shape(c, ell(640, H, 174), "#dce6ff", null); });
  inside(c, box(0, H, 1280, H, 0), () => { glow(c, 640, H, 420, "255,214,70", 0.9); for (let i = 0; i < 15; i++) { const a = Math.PI * (i + 0.5) / 15, w = 0.05; c.beginPath(); zug(c, [[640 + Math.cos(a - w) * 216, H + Math.sin(a - w) * 216], [640 + Math.cos(a) * (i % 2 ? 268 : 292), H + Math.sin(a) * (i % 2 ? 268 : 292)], [640 + Math.cos(a + w) * 216, H + Math.sin(a + w) * 216]]); c.closePath(); c.fillStyle = "#ffbf1c"; c.fill(); } shape(c, ell(640, H, 206), "#ffca2b", null); shape(c, ell(640, H, 174), "#ffe88a", null); });
  wolke(c, 236, 424, 0.9, "#fff"); wolke(c, 1010, 416, 0.7, "#fff"); wolke(c, 880, 470, 0.5, "#fff"); kopfueber(c, H, () => { wolke(c, 330, 420, 0.7, "#6f8df0"); wolke(c, 940, 424, 0.85, "#6f8df0"); });
  // Das Band als gemeinsamer Horizont
  const w = (x, f) => Math.sin(x * 0.014 + t * 1.6 + f) * 5; glow(c, 640, H, 700, "90,255,235", 0.5, 0.14); shape(c, q => { for (let x = -20; x <= 1300; x += 20) q.lineTo(x, H - 13 + w(x, 0)); for (let x = 1300; x >= -20; x -= 20) q.lineTo(x, H + 13 + w(x, 2.2)); q.closePath(); }, lin(c, H - 18, H + 18, [[0, "#1cb9c8"], [0.5, "#86fff1"], [1, "#1fd0bd"]]), INK, 6); c.beginPath(); for (let x = -20; x <= 1300; x += 20) c.lineTo(x, H + w(x, 1) * 0.7); strich(c, 4, "#fff");
  stadt(c, HT, t); kopfueber(c, H, () => stadt(c, HN, t));
  // Katze schleicht, ihr Spiegelbild erschrickt
  const kx = 196, ky = 724 - 146 - 55; at(c, kx, ky, 0, 1.08, () => katze(c, "schleicht", KG, t)); kopfueber(c, H, () => { const hu = Math.abs(Math.sin(t * 9)) * 5; at(c, kx, ky - 16 - hu, 0, 1.08, () => katze(c, "schreck", KN, t)); c.beginPath(); for (const x of [-58, -8, 58]) { c.moveTo(kx + x, ky - 2); c.lineTo(kx + x * 1.15, ky - 12); } strich(c, 5, "#fff"); });
  // Kuchen über die Grenze gereicht: beide halten denselben Teller
  const sx = 1104, dy = 724 - 92 - 63, ky2 = 396 + Math.sin(t * 1.6) * 4, HO = "#ffdcbc", HU = "#c98a5e", ho = ky2 - 6, hu2 = ky2 + 4;
  at(c, sx, dy, 0, 1.12, () => mensch(c, HU, TUE, "#5a2f1c", t, 0, 50 / 1.12, (hu2 - dy) / 1.12)); kopfueber(c, H, () => at(c, sx, dy, 0, 1.12, () => mensch(c, HO, "#8d7bf0", "#fff0a0", t, 1, 88 / 1.12, (720 - ho - dy) / 1.12)));
  at(c, sx, ky2, 0, 1, () => { teller(c, 88); at(c, 0, -4, 0, 1.1, () => kuchen(c)); }); for (const s of [-1, 1]) { griff(c, sx + s * 88, ho, HO, s); griff(c, sx + s * 50, hu2 + 6, HU, s); }
  // zwei Bälle: einer fällt auf, einer ab
  for (const s of [-1, 1]) { const x = 640 - s * 268, y = H + s * 128; c.beginPath(); for (const d of [-24, 0, 24]) { c.moveTo(x + d, y - s * (d ? 46 : 54)); c.lineTo(x + d, y - s * (d ? 82 : 112)); } doppel(c, 8, s > 0 ? GELB : "#8fb0ff", 8); h.ball(x, y, 42); }
  // Tilda genau auf der Grenze, oben Mondlicht, unten Sonne; der Stiefel steht frei unter dem Kinn
  const ty = H - 14 + Math.sin(t * 1.8) * 4, r = 116; K.drawWornShoe(c, "weltschuh", 632, ty + r * 1.42, r * 0.4, 1, GELB, 0, t); K.drawHead(c, "weltkopf", 640, ty, r, { dir: 1, mood: "", look: -0.35, mond: true, t });
}
export default {
  name: "Kopfüber", satz: "Oben ist hier das neue Unten, wenigstens für den Ball.", zeit: 2,
  arena, hinten, vorn,
  lage: t => { const [x, y] = weg(bU(t)); return { p: [{ x: PX0, dir: 1, mood: "" }, { x: M + 420, dir: -1, mood: "" }], b: { x, y, a: t * 4 + 0.35 - 8, r: BR, vx: 0, vy: 0 } }; },
  kopf: { name: "Tilda Kopfstand", char: { skin: "#ffd2a8", hair: "#24378f", acc: "#27dccb" }, stil: tilda, superName: "Deckenläufer", superSatz: "Der Ball fällt nach oben, rollt an der Decke und stürzt herab. Sein Schatten verrät wo.", superFarbe: TUE, superbild },
  schuh, ball, rahmen, tor, knopf: GELB, start,
};
