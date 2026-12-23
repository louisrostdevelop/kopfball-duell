// Grüne Welle: Feierabend auf der großen Kreuzung. Grundbausteine sind Ampellampe, Straße mit Mittelstrichen, runde Autos mit
// Scheinwerferaugen und die Igelfamilie. Daraus entstehen Kreuzung, Ampelina, Bus-Schuh, Straßenball, Ringstraße und Startseite.
import * as K from "../kit.js";
const { INK, TAU, FT, G, M, W, GOAL_W, ell, shape, box, poly, lin, linX, at, mix, clamp, smooth, eo, back, inside, streu, glow, strich, feld, aus, einmal } = K;
const PI = Math.PI;

// ---------- Farbwelt ----------
const GRN = "#17695a", GRND = "#0c4038", GRNH = "#2f9a80", LAV = "#a794ea", LAVH = "#d0c4ff", LAVD = "#6f5bb8", LAVT = "#4b3a8c", ASP = "#6d6a86", ASPH = "#8d8aa6", ASPD = "#4a4763", HELLA = "#efecf7";
const KOR = "#ff7a6b", GELB = "#ffd23a", GELBD = "#eda112", ORA = "#ff8b22", ORAD = "#d9600f", ROT = "#ff3d48", GRUEN = "#25e58f", BLAU = "#2f7be8", TUERK = "#2fb9c6", ROSA = "#ff86b0";
const LICHT = { r: [ROT, "#ffc2b5", "#7a2736", "255,60,66"], n: ["#ffc81f", "#fff6c2", "#7a6128", "255,205,60"], g: [GRUEN, "#d6ffe6", "#17604a", "50,240,150"] };
const zug = (c, l) => l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
/** Punkte auf Bézierkurven, hintereinander: [[p0,p1,p2,p3], …] */
const bez = (l, n = 22) => l.flatMap(([a, b, d, e], j) => Array.from({ length: n + (j === l.length - 1) }, (_, i) => { const q = i / n, p = 1 - q; return [0, 1].map(k => p ** 3 * a[k] + 3 * p * p * q * b[k] + 3 * p * q * q * d[k] + q ** 3 * e[k]); }));
const ort = (l, u) => { const f = clamp(u, 0, 1) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(f)), k = f - i, [a, b] = [l[i], l[i + 1]]; return [mix(a[0], b[0], k), mix(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; };

// ---------- Ampel ----------
/** Eine Lampe mit Schirm; an: 0..1, klapp: Schirm nach unten geklappt (0..1), neig: Schirm schräg wie eine Braue */
function lampe(c, x, y, r, f, an, { lw = 5, schirm = true, klapp = 0, neig = 0, voll = false } = {}) {
  const [F, H, D, rgb] = LICHT[f];
  if (an > 0) glow(c, x, y, r * 2.5, rgb, (voll ? 0.9 : 0.6) * an);
  shape(c, ell(x, y, r), INK, INK, lw);
  const g = c.createRadialGradient(x - r * 0.2, y - r * 0.15, r * 0.05, x, y, r); if (an > 0.5) { g.addColorStop(0, voll ? "#fff" : H); if (voll) g.addColorStop(0.34, H); g.addColorStop(voll ? 0.72 : 0.45, F); g.addColorStop(1, K.shade(F, -0.18)); } else { g.addColorStop(0, K.shade(D, 0.16)); g.addColorStop(1, D); }
  shape(c, ell(x, y, r * 0.9), g, null);
  inside(c, ell(x, y, r * 0.9), () => {                                          // geriffeltes Glas
    c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(x - r, y + i * r * 0.36 - r * 0.12); c.quadraticCurveTo(x, y + i * r * 0.36 + r * 0.16, x + r, y + i * r * 0.36 - r * 0.12); } strich(c, r * 0.06, an > 0.5 ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.1)");
    c.fillStyle = `rgba(255,255,255,${an > 0.5 ? 0.6 : 0.2})`; c.beginPath(); c.ellipse(x - r * 0.38, y + r * 0.42, r * 0.2, r * 0.11, 0.7, 0, TAU); c.fill();
  });
  if (schirm) at(c, x, y, neig, 1, () => {
    const u = mix(-0.72, 0.12, klapp), p = q => { q.moveTo(-r * 1.2, r * 0.12); q.bezierCurveTo(-r * 1.28, -r * 1.55, r * 1.28, -r * 1.55, r * 1.2, r * 0.12); q.bezierCurveTo(r * 0.95, u * r, -r * 0.95, u * r, -r * 1.2, r * 0.12); q.closePath(); };
    shape(c, p, lin(c, -r * 1.1, 0, [[0, GRNH], [0.5, GRN], [1, GRND]]), INK, lw);
    c.beginPath(); c.moveTo(-r * 0.8, -r * 0.62); c.quadraticCurveTo(-r * 0.45, -r * 0.98, r * 0.05, -r * 1.0); strich(c, r * 0.1, "rgba(255,255,255,.4)");
  });
}
/** Stehende Ampel, 0,0 = Mitte oben, h Höhe; an: { r, n, g } */
function ampel(c, h, an, lw = 6) {
  const w = h * 0.44, r = h * 0.128;
  for (const s of [-1, 1]) for (const k of [0.19, 0.5, 0.81]) shape(c, poly([[s * w * 0.42, h * (k - 0.08)], [s * w * 0.68, h * (k - 0.05)], [s * w * 0.58, h * (k + 0.05)], [s * w * 0.42, h * (k + 0.08)]]), GRND, INK, lw);
  shape(c, box(-w / 2, 0, w, h, w * 0.3), linX(c, -w / 2, w / 2, [[0, GRNH], [0.16, GRN], [0.72, GRN], [1, GRND]]), INK, lw * 1.3);
  shape(c, box(-w / 2 + lw * 1.8, lw * 1.8, w - lw * 3.6, h - lw * 3.6, w * 0.24), null, "rgba(180,255,225,.22)", lw * 0.6);
  [["r", 0.2], ["n", 0.505], ["g", 0.81]].forEach(([f, k]) => lampe(c, 0, h * k, r, f, an[f] || 0, { lw }));
}

// ---------- Autos ----------
/** Rundes Auto von vorn, 0,0 = Boden Mitte, b Breite; lid 0..1 genervt, blick -1..1, hup Hupstriche */
function auto(c, b, col, { blick = 0, hoch = 0, lid = 0.35, hup = 0, froh = false, licht = 0, lw = 5, linie = INK } = {}) {
  c.save(); c.scale(b / 200, b / 200); const L = lw * 200 / b, tief = K.shade(col, -0.24), hell = K.shade(col, 0.28);
  for (const s of [-1, 1]) shape(c, box(s * 62 - 20, -34, 40, 36, 10), "#2b2947", linie, L);
  shape(c, q => { q.moveTo(-74, -80); q.bezierCurveTo(-66, -186, -50, -190, 0, -190); q.bezierCurveTo(50, -190, 66, -186, 74, -80); q.closePath(); }, lin(c, -190, -80, [[0, hell], [0.3, col]]), linie, L);
  shape(c, q => { q.moveTo(-58, -96); q.bezierCurveTo(-52, -162, -42, -168, 0, -168); q.bezierCurveTo(42, -168, 52, -162, 58, -96); q.closePath(); }, lin(c, -168, -96, [[0, "#5a4a9c"], [1, "#c9b8ff"]]), linie, L * 0.8);
  c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); zug(c, [[-34, -100], [-14, -160], [4, -160], [-16, -100]]); c.fill();
  for (const s of [-1, 1]) shape(c, ell(s * 88, -112, 13, 10), col, linie, L * 0.8);
  shape(c, box(-98, -112, 196, 88, 40), lin(c, -112, -24, [[0, hell], [0.28, col], [0.75, col], [1, tief]]), linie, L);
  shape(c, box(-88, -38, 176, 17, 8), "#e9e5f5", linie, L * 0.8);
  for (const s of [-1, 1]) {
    if (licht) glow(c, s * 56, -72, 74, "255,244,170", 0.85 * licht); shape(c, ell(s * 56, -72, 30), "#fffbe2", linie, L); c.fillStyle = INK; c.beginPath(); c.arc(s * 56 + blick * 12, -70 + hoch * 11, 13, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 56 + blick * 12 + 4, -75 + hoch * 11, 4.5, 0, TAU); c.fill();
    if (lid > 0) inside(c, ell(s * 56, -72, 29), () => { const y = -102 + 60 * lid; shape(c, poly([[s * 56 - 40, -120], [s * 56 + 40, -120], [s * 56 + 40, y - s * 7], [s * 56 - 40, y + s * 7]]), tief, linie, L * 0.9); });
    shape(c, ell(s * 56, -72, 30), null, linie, L);
  }
  c.beginPath(); if (froh) c.arc(0, -66, 14, 0.2, PI - 0.2); else { c.moveTo(-14, -52); c.quadraticCurveTo(0, -62, 14, -52); } strich(c, L, linie);
  if (hup) for (const s of [-1, 1]) for (const [k, a] of [[0, 0.2], [1, -0.25], [2, -0.7]]) { c.beginPath(); const x = s * 116, y = -112, d = 14 + hup * 6; c.moveTo(x + s * Math.cos(a) * d, y + Math.sin(a) * d - k * 6); c.lineTo(x + s * Math.cos(a) * (d + 24), y + Math.sin(a) * (d + 24) - k * 6); strich(c, L * 2.4, INK); strich(c, L * 1.1, GELB); }
  c.restore();
}
/** Auto von der Seite, fährt nach +x, 0,0 = Boden Mitte, l Länge; auge: Scheinwerfer als Auge */
function autoS(c, l, col, { lw = 3, augeAn = false, licht = 0, blick = 0.3, brems = 0 } = {}) {
  c.save(); c.scale(l / 100, l / 100); const L = lw * 100 / l;
  if (licht) { c.fillStyle = linX(c, 46, 100, [[0, `rgba(255,244,190,${0.75 * licht})`], [1, "rgba(255,244,190,0)"]]); c.beginPath(); zug(c, [[46, -26], [100, -40], [100, 0], [46, -16]]); c.fill(); }
  shape(c, q => { q.moveTo(-34, -28); q.bezierCurveTo(-30, -62, -20, -62, -2, -62); q.bezierCurveTo(18, -62, 24, -50, 32, -28); q.closePath(); }, K.shade(col, 0.18), INK, L);
  shape(c, q => { q.moveTo(-24, -32); q.bezierCurveTo(-21, -53, -15, -53, -4, -53); q.lineTo(-4, -32); q.closePath(); q.moveTo(3, -53); q.bezierCurveTo(13, -52, 16, -46, 22, -32); q.lineTo(3, -32); q.closePath(); }, "#dccfff", INK, L * 0.6);
  shape(c, box(-50, -38, 100, 28, 13), lin(c, -38, -10, [[0, K.shade(col, 0.25)], [0.4, col], [1, K.shade(col, -0.22)]]), INK, L);
  for (const x of [-26, 27]) { shape(c, ell(x, -10, 11.5), "#2b2947", INK, L * 0.8); shape(c, ell(x, -10, 5), "#e9e5f5", null); }
  if (augeAn) { shape(c, ell(40, -30, 11), "#fffbe2", INK, L * 0.8); c.fillStyle = INK; c.beginPath(); c.arc(40 + blick * 9, -30, 5, 0, TAU); c.fill(); } else shape(c, ell(46, -25, 4.5, 5.5), "#fff3b0", INK, L * 0.5);
  if (brems) glow(c, -50, -25, 34, "255,40,50", 0.95 * brems); shape(c, ell(-47, -25, brems ? 6 : 3.2, brems ? 7 : 5), brems ? "#ff6a6a" : ROT, brems ? INK : null, L * 0.5); c.restore();
}

// ---------- Igel ----------
function kelle(c, x, y, rot, an) { at(c, x, y, rot, 1, () => { shape(c, box(-3.5, -30, 7, 32, 3), "#fff", INK, 3.5); shape(c, ell(0, -42, 17), "#fff", INK, 4); shape(c, ell(0, -42, 11.5), an ? GRUEN : ROT, null); }); }
/** Igel von der Seite, läuft nach +x, 0,0 = Füße, etwa 100 breit; kellen: [Winkel links, Winkel rechts] */
function igel(c, s, { t = 0, geh = 0, kellen = null, kelleAn = true, lw = 4.5, hoch = 0, zu = false, zieht = false } = {}) {
  c.save(); c.scale(s, s); const L = lw / s, bein = Math.sin(t * 13) * geh;
  if (kellen && kellen.length > 1) kelle(c, 2, -46, kellen[1], kelleAn);
  for (const [x, k] of [[-26, 1], [-8, -1], [12, 1], [26, -1]]) shape(c, ell(x + bein * k * 6, -3 - Math.max(0, bein * k) * 5, 8, 6), "#c98f62", INK, L);
  c.translate(0, -Math.abs(bein) * 2);
  shape(c, q => { q.moveTo(-44, -10); q.quadraticCurveTo(-10, 4, 34, -6); q.bezierCurveTo(48, -8, 60, -14, 66, -20); q.bezierCurveTo(54, -28, 46, -46, 24, -48); q.lineTo(-20, -40); q.closePath(); }, lin(c, -48, 0, [[0, "#ffe3bd"], [1, "#e8b27e"]]), INK, L);
  const N = 12, z = q => { q.moveTo(-40, -8); for (let i = 0; i <= N; i++) { const a = PI * 0.97 + i / N * PI * 0.8, R = 1.0, A = a + PI * 0.8 / N / 2; q.lineTo(-4 + Math.cos(a) * 43 * R, -18 + Math.sin(a) * 39 * R); if (i < N) q.lineTo(-7 + Math.cos(A - 0.06) * 58, -19 + Math.sin(A - 0.06) * 54); } q.quadraticCurveTo(16, -30, 16, -14); q.quadraticCurveTo(-6, -2, -40, -8); q.closePath(); };
  shape(c, z, lin(c, -72, 0, [[0, "#a5704f"], [0.5, "#7b4a3c"], [1, "#573042"]]), INK, L);
  c.beginPath(); for (const [x, y] of [[-28, -26], [-12, -40], [-14, -18], [4, -30], [-30, -12], [0, -52], [-24, -44]]) { c.moveTo(x, y); c.lineTo(x - 7, y - 9); } strich(c, 3.4, "#e0a97c");
  shape(c, ell(17, -44, 8, 8), "#e8b27e", INK, L * 0.8);
  if (zu) { c.beginPath(); c.arc(36, -30, 5, PI * 1.1, PI * 1.9); strich(c, 3.6, INK); } else { c.fillStyle = INK; c.beginPath(); c.ellipse(36, -30 - hoch, 4.6, 6, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(37.6, -32.5 - hoch, 1.8, 0, TAU); c.fill(); }
  c.fillStyle = "rgba(255,110,110,.5)"; c.beginPath(); c.arc(32, -17, 5, 0, TAU); c.fill(); c.beginPath(); c.arc(46, -17, 6, 0.3, 1.9); strich(c, 3, INK); shape(c, ell(66, -21, 6, 5.5), INK, null);
  if (kellen) { shape(c, ell(14, -20, 9, 7, -0.6), "#ffe3bd", INK, L); kelle(c, 20, -24, kellen[0], kelleAn); }
  c.restore();
}

// ---------- Straße ----------
/** Hochstraße entlang der Punkte: Schattenkante, Fahrbahn, helle Brüstung, Striche */
function hochstrasse(c, l, b, { hell = LAVH, mitte = LAV, tief = LAVD, lw = 5, striche = "#fff", linie = INK } = {}) {
  c.lineCap = "butt"; const w = (dy, d, col) => { c.beginPath(); zug(c, l.map(([x, y]) => [x, y + dy])); strich(c, d, col); };
  w(b * 0.3, b + lw * 2, linie); w(0, b + lw * 2, linie); w(b * 0.3, b, tief); w(0, b, mitte); w(-b * 0.36, b * 0.22, hell); w(b * 0.42, b * 0.14, hell);
  if (striche) { c.setLineDash([b * 0.7, b * 0.6]); w(b * 0.05, b * 0.11, striche); c.setLineDash([]); } c.lineCap = "round";
}
const pfeiler = (c, x, y0, y1, b, col, col2, linie = INK, lw = 5) => { shape(c, poly([[x - b * 0.95, y0], [x + b * 0.95, y0], [x + b * 0.5, y0 + b], [x + b * 0.5, y1], [x - b * 0.5, y1], [x - b * 0.5, y0 + b]]), linX(c, x - b * 0.6, x + b * 0.6, [[0, col], [1, col2]]), linie, lw); };
/** Häuserzeile, deren Fenster angehen */
function haeuser(c, x0, x1, y1, hmin, hmax, seed, c1, c2, fenster = "255,226,150", linie = "rgba(60,34,110,.5)") {
  const r = K.rng(seed); for (let x = x0; x < x1;) { const b = r(70, 135), h = r(hmin, hmax), y = y1 - h, art = r();
    if (art < 0.3) shape(c, ell(x + b / 2, y + 4, b * 0.34, b * 0.3), c1, linie, 4); else if (art < 0.5) shape(c, box(x + b * 0.44, y - 46, 8, 50, 2), c1, linie, 3); else if (art < 0.7) shape(c, poly([[x + 4, y + 2], [x + b / 2, y - 36], [x + b - 4, y + 2]]), c1, linie, 4);
    shape(c, box(x, y, b, h + 10, 8), lin(c, y, y1, [[0, c1], [1, c2]]), linie, 4); const n = Math.floor((b - 16) / 24); for (let i = 0; i < n; i++) for (let q = 0; q < Math.floor((h - 24) / 32); q++) { c.fillStyle = `rgba(${fenster},${r() < 0.42 ? 0.95 : 0.16})`; c.beginPath(); c.roundRect(x + (b - n * 24) / 2 + i * 24 + 5, y + 18 + q * 32, 13, 18, 4); c.fill(); } x += b + r(-10, 12); }
}
const wolke = (c, x, y, s, a = 0.5) => { c.fillStyle = `rgba(255,232,214,${a})`; c.beginPath(); for (const [u, v, r] of [[-60, 0, 26], [-24, -16, 34], [18, -10, 30], [56, 2, 22]]) { c.moveTo(x + u * s + r * s, y + v * s); c.arc(x + u * s, y + v * s, r * s, 0, TAU); } c.rect(x - 60 * s, y, 118 * s, 25 * s); c.fill(); };
function loewenzahn(c, x, y, s, lw = 4) { at(c, x, y, 0, s, () => {
  const L = lw / s; for (const f of [-1, 1]) shape(c, q => { q.moveTo(0, 0); q.bezierCurveTo(f * 14, -20, f * 30, -14, f * 42, -18); q.lineTo(f * 34, -8); q.lineTo(f * 30, -10); q.lineTo(f * 22, -1); q.lineTo(f * 16, -4); q.closePath(); }, "#46c56c", INK, L);
  c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(5, -22, 0, -44); strich(c, 7 + L * 1.6, INK); strich(c, 7, "#7be08a");
  shape(c, K.star(0, -54, 26, 18, 12), GELB, INK, L); shape(c, K.star(0, -55, 15, 9, 9), "#fff0a0", null);
}); }
/** Rundes blau-rotes Halteverbotsschild, 0,0 = Mitte */
function schild(c, r, lw = 6) { shape(c, ell(0, 0, r), "#fff", INK, lw * 2); shape(c, ell(0, 0, r), "#fff", INK, lw); shape(c, ell(0, 0, r * 0.92), ROT, null); shape(c, ell(0, 0, r * 0.68), lin(c, -r, r, [[0, "#4b95ff"], [1, "#1f5fd0"]]), null); inside(c, ell(0, 0, r * 0.8), () => { c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r, -r); c.lineTo(-r, r); strich(c, r * 0.22, ROT); }); c.beginPath(); c.arc(0, 0, r * 0.8, PI * 1.1, PI * 1.45); strich(c, r * 0.08, "rgba(255,255,255,.7)"); }
const himmel = (c, x0, y0, b, h) => { c.fillStyle = lin(c, y0, y0 + h, [[0, "#5d3b9e"], [0.24, "#b9529a"], [0.52, "#ff6f72"], [0.8, "#ffa07a"], [1, "#ffd3a0"]]); c.fillRect(x0, y0, b, h); };

// ---------- Arena ----------
const TAKT = 5, ROT0 = 2.6, ROT1 = 4.7;                                           // Ampeltakt in Sekunden
const phase = t => { const p = ((t % TAKT) + TAKT) % TAKT; return { p, rot: p >= ROT0 && p < ROT1, gelb: p >= ROT0 - 0.35 && p < ROT0, k: clamp((p - ROT0) / (ROT1 - ROT0), 0, 1) }; };
const AN = t => { const f = phase(t); return { r: f.rot ? 1 : 0, n: f.gelb ? 1 : 0, g: f.rot || f.gelb ? 0 : 1 }; };
const S1 = bez([[[-120, 158], [260, 150], [440, -78], [M, -64]], [[M, -64], [1290, -50], [1470, -170], [1900, -178]]]), S2 = bez([[[-120, -150], [330, -160], [520, 196], [1000, 212]], [[1000, 212], [1330, 226], [1420, 44], [1900, 30]]]);
const FARBEN = [TUERK, GELB, ROSA, "#ff6a55", "#f4efe6", "#7fd66b"];
const WARTE = [[76, 146, 0], [272, 128, 1], [462, 156, 2], [660, 126, 4], [1258, 150, 3], [1530, 116, 5], [1672, 146, 0]];
// Zwischen zwei Rotphasen rückt der Verkehr um genau einen Abstand vor: beim Halten bleibt es rund um den Ball frei
const FAHRT = TAKT - ROT1 + ROT0, U1 = 0.11, U2 = 0.982, DUNST = ["#6fa3c9", "#d8b7e8", "#d9a35c", "#8f86d6", "#e6dcf5"];
const BA = [M + 302, 78], bahn = x => BA[1] + 482 * ((x - BA[0]) / 350) ** 2, BX0 = M - 16, BXR = M + 264, BX1 = M + 680;
/** Fahrzeit des Verkehrs: läuft nur, solange nicht Rot ist */
const fahrzeit = t => { const n = Math.floor(t / TAKT), p = t - n * TAKT; return n * (TAKT - ROT1 + ROT0) + (p < ROT0 ? p : p < ROT1 ? ROT0 : p - ROT1 + ROT0); };
const ballX = t => { const { p } = phase(t); return p < ROT0 ? mix(BX0, BXR, smooth(clamp((p - 1.9) / 0.7, 0, 1) * 0.5) * 2) : p < ROT1 ? BXR : mix(BXR, BX1, (p - ROT1) / (TAKT - ROT1)); };
const WARTEF = ["#5f9fc4", "#e6b85e", "#e58ab8", "#e8807a", "#d8cfe8", "#8fbf98"];   // Autos im Abenddunst
const arena = {
  bg(b, R) {
    b.lineJoin = b.lineCap = "round"; const B = R.x1 - R.x0; himmel(b, R.x0, R.y0, B, FT - R.y0);
    glow(b, 360, 190, 520, "255,232,170", 0.95); shape(b, ell(360, 176, 92), lin(b, 84, 268, [[0, "#fff6cf"], [1, "#ffc27a"]]), null);
    wolke(b, 150, -80, 1.3, 0.42); wolke(b, 1430, -20, 1.5, 0.4); wolke(b, 1640, -205, 1, 0.3); wolke(b, 420, -190, 0.9, 0.3);
    haeuser(b, R.x0 - 20, R.x1 + 20, 340, 120, 300, 17, "#c56aa6", "#ee8b8c", "255,240,190", "rgba(120,50,130,.35)");
    // ferne Hochstraße, davor die nahe
    for (const x of [90, 470, 1230, 1600]) pfeiler(b, x, ort(S2, (x + 120) / 2020)[1] + 26, 340, 26, "#b99be6", "#8f78cf", "#5a3f96", 4);
    hochstrasse(b, S2, 40, { hell: "#e3d6ff", mitte: "#b8a0ea", tief: "#8d74cc", lw: 4, linie: "#5a3f96", striche: "rgba(255,255,255,.75)" });
    haeuser(b, R.x0 - 40, R.x1 + 20, 340, 40, 120, 71, "#8a62b8", "#a870b4", "255,222,140", "rgba(70,34,120,.5)");
    for (const x of [212, 610, 1180, 1530]) pfeiler(b, x, ort(S1, x < M ? (x + 120) / 1001 * 0.5 : 0.5 + (x - M) / 1019 * 0.5)[1] + 34, 345, 38, LAV, LAVD);
    hochstrasse(b, S1, 62);
    // Bordstein mit Hecke, davor der Asphalt mit Zebrastreifen als Feldmuster
    b.fillStyle = lin(b, 262, FT, [[0, ASP], [1, ASPH]]); b.fillRect(R.x0, 268, B, FT - 268); b.beginPath(); b.moveTo(R.x0, 268); b.lineTo(R.x1, 268); strich(b, 6, INK);
    K.boden(b, R, "#d3cbeb", "#b9b1d8", null, "#2a2350"); 
    b.save(); b.beginPath(); b.rect(R.x0, FT, B, R.y1 - FT); b.clip(); const r = K.rng(9); for (let i = 0; i < 260; i++) { b.fillStyle = i % 2 ? "rgba(60,50,100,.12)" : "rgba(255,255,255,.22)"; b.beginPath(); b.ellipse(r(R.x0, R.x1), r(FT, R.y1), r(2, 5), r(1, 2.4), 0, 0, TAU); b.fill(); }
    glow(b, M, FT + 40, 760, "255,170,130", 0.35, 0.3); b.restore(); for (const [x, y] of [[0, 2.6], [-1.3, 0], [1.3, 0], [0, -1]]) { b.save(); b.translate(x, y); K.fieldLines(b, y > 2 ? "#a9762f" : "#ffc02e", R); b.restore(); }
    // Kanaldeckel und Löwenzahn
    for (const [x, y, s] of [[1490, 408, 0.8], [1270, 690, 1.2]]) at(b, x, y, 0, s, () => { shape(b, ell(0, 0, 46, 15), ASP, INK, 4); shape(b, ell(0, -1, 35, 10), null, "#b3afca", 3); b.beginPath(); for (const q of [-18, 0, 18]) { b.moveTo(q, -7); b.lineTo(q, 6); } strich(b, 4, "#b3afca"); });
    shape(b, box(R.x0 - 10, FT - 14, B + 20, 18, 3), lin(b, FT - 14, FT + 4, [[0, "#fff"], [1, "#b8b2d2"]]), INK, 5); b.beginPath(); for (let x = -200; x < 2000; x += 92) { b.moveTo(x, FT - 12); b.lineTo(x, FT + 2); } strich(b, 3, "rgba(60,46,110,.5)");
    loewenzahn(b, 58, 708, 0.95);
  },
  mid(c, s) {
    c.lineJoin = c.lineCap = "round"; const t = s.t, f = phase(t), an = AN(t);
    // Rot gilt für alle: auch auf den Hochstraßen steht der Verkehr und zeigt Bremslichter
    const T = fahrzeit(t), li = f.rot ? 0.25 : 1, br = f.rot ? 1 : 0;
    for (let i = 0; i < 6; i++) { const u = (i / 6 + U2 + T / (6 * FAHRT)) % 1, [x, y, a] = ort(S2, u); at(c, x, y - 2, a, 1, () => autoS(c, 38, DUNST[(i * 2 + 1) % 5], { lw: 3, licht: 0.8 * li, brems: br })); }
    for (let i = 0; i < 5; i++) { const u = (i / 5 + U1 + T / (5 * FAHRT)) % 1, [x, y, a] = ort(S1, u); at(c, x, y + 6, a, 1, () => autoS(c, 66, DUNST[i % 5], { lw: 3.6, licht: li, brems: br })); }
    // Schein der Ampel auf Hochstraßen, Himmel und Boden
    if (f.rot) { glow(c, M, -75, 700, "255,40,60", 0.62, 0.8); glow(c, M, FT + 90, 620, "255,60,70", 0.34, 0.3); } else if (!f.gelb) { glow(c, M, 200, 520, "60,240,160", 0.42, 0.8); glow(c, M, FT + 90, 560, "60,240,160", 0.28, 0.3); }
    // wartende Autos: alle schauen den Igeln nach
    const ix = igelX(t); WARTE.forEach(([x, b, k], i) => { const go = !f.rot && !f.gelb, hop = go ? Math.max(0, Math.sin(t * 7 - i * 0.9)) * 16 : Math.abs(Math.sin(t * 5 + i * 1.7)) * 2; K.schatten(c, x, b * 0.52, 0.28, FT - 16); at(c, x, FT - 16 - hop, Math.sin(t * 9 + i) * 0.008, 1, () => auto(c, b, WARTEF[k], { linie: "#3d2c74", lw: 4, blick: go ? 0 : clamp((ix - 150 - x) / 260, -1, 1), hoch: go ? 0 : 0.6, lid: go ? 0 : [0.42, 0.3, 0, 0.5, 0.36, 0.5, 0.3][i], froh: go || i === 2, licht: go ? 0.5 : 0, hup: go && (los(t) < 0.75 || i === 1 || i === 4) ? 0.5 + 0.5 * Math.sin(t * 9) : 0 })); });
    // Die große Ampel hängt an zwei Stahlseilen über der Mitte
    const sw = Math.sin(t * 1.3) * 0.012; at(c, M, -300, sw, 1, () => { for (const x of [-52, 52]) K.rohr(c, q => { q.moveTo(x, 0); q.lineTo(x, 130); }, 7, "#c9c2e4"); at(c, 0, 122, 0, 1, () => ampel(c, 452, an, 7)); });
    // Igelfamilie nutzt das Rot
    IGEL.forEach(([d, sc], i) => { const x = ix - d - (i === 3 ? bummel(t) : 0), l = los(t), q = i === 3 && l < 1.4 ? clamp(l / 0.34, 0, 1) : 0, y = 424 - 100 * q - Math.sin(q * PI) * 46; K.schatten(c, x, 52 * sc, 0.28, y + 2); at(c, x, y, 0, 1, () => { if (i === 3) { K.schatten(c, -112, 24, 0.28, 2); c.beginPath(); c.moveTo(-34 * sc, -16 * sc); c.quadraticCurveTo(-60, 0, -90, -20); strich(c, 9, INK); strich(c, 4, "#ff5a66"); K.drawBall(c, "klassik", -112, -25, 25, t * 5, 1, null, { t }); } igel(c, sc, { t: t + i * 0.13, geh: f.rot ? 1 : 0.6, kellen: i ? null : [0.32], kelleAn: false }); }); });
  },
};
/** Zeit seit dem Umspringen auf Grün */
const los = t => (((t - ROT1) % TAKT) + TAKT) % TAKT;
/** Der Kleinste trödelt bei Rot und flitzt bei Grün hinterher */
const bummel = t => { const { p } = phase(t); return p >= ROT0 ? 60 * smooth((p - ROT0) / 0.8) : 60 * (1 - smooth(p / 0.7)); };
const IGEL = [[0, 1.3], [162, 1.05], [290, 0.8], [392, 0.68]], igelX = t => { const { p } = phase(t); return -138 + 600 * ((p + 3) % TAKT); };
const HOF = 92;                                                                   // Radius der ruhigen Scheibe hinter dem Ball
function hintenA(c, s) {
  const f = phase(s.t), [bx, by] = [s.b.x, s.b.y], zx = BX1, zy = G + 2;
  // schmal werdendes Band entlang der Flugbahn, von xa bis zum Ball
  const schweif = (xa, br, col) => { const l = [], r = []; for (let i = 0; i <= 30; i++) { const q = i / 30, x = mix(xa, bx, q), d = 2 * 482 * (x - BA[0]) / 350 ** 2, m = Math.hypot(1, d), w = mix(1, br, q); l.push([x - d / m * w, bahn(x) + w / m]); r.push([x + d / m * w, bahn(x) - w / m]); } shape(c, q => { zug(q, l); r.reverse().forEach(([x, y]) => q.lineTo(x, y)); q.closePath(); }, col, null); };
  if (!f.rot) {                                                                   // Grün: der Ball schießt mit Lichtschweif los
    const l = los(s.t); if (l < TAKT - ROT1 && bx > BXR + 4) { glow(c, bx, by, 170, "60,245,160", 0.8); schweif(BXR - 20, 50, INK); schweif(BXR, 43, GRUEN); schweif(BXR + 20, 22, "#e2ffee"); }
    return;
  }
  // Landepunkt: flacher leuchtender Ring am Boden
  const pu = 1 + 0.06 * Math.sin(s.t * 6); at(c, zx, zy, 0, pu, () => {
    c.save(); c.scale(1, 0.26); glow(c, 0, 0, 130, "255,206,40", 0.9); c.restore();
    shape(c, ell(0, 0, 76, 20), "rgba(255,196,30,.55)", INK, 17); shape(c, ell(0, 0, 76, 20), null, GELB, 9); shape(c, ell(0, 0, 30, 10), GELB, INK, 6);
  });
  // eingefrorene Flugspur mit zwei blassen Ballbildern
  schweif(BX0 + 34, 46, lin(c, by, 540, [[0, "rgba(255,244,232,.7)"], [0.5, "rgba(255,226,214,.4)"], [1, "rgba(255,210,200,0)"]]));
  for (const [q, a] of [[0.3, 0.3], [0.58, 0.5]]) { const x = mix(BX0 + 34, bx, q); K.drawBall(c, "weltball", x, bahn(x), 30, 0, a, null, { t: s.t }); }
  // Rest der Bahn: gelbe Punkte mit dunkler Kontur, zum Ziel hin größer, bis in die Ringmitte
  const pkt = [[bx, by]]; let xx = bx; while (bahn(xx) < zy - 1) { xx += 1; pkt.push([Math.min(xx, zx), Math.min(bahn(xx), zy)]); } const len = [0]; for (let i = 1; i < pkt.length; i++) len.push(len[i - 1] + Math.hypot(pkt[i][0] - pkt[i - 1][0], pkt[i][1] - pkt[i - 1][1]));
  const ges = len[len.length - 1] - 34, N = 11, x0 = HOF + 34; for (let n = 0; n <= N; n++) { const q = n / N, z = x0 + (ges - x0) * mix(q, q * q, 0.22), i = Math.max(0, len.findIndex(v => v >= z - 0.01)), R = mix(9, 17, q) * (1 + 0.16 * Math.max(0, Math.sin(s.t * 7 - n * 0.7))); shape(c, ell(pkt[i][0], pkt[i][1], R), GELB, INK, 11); shape(c, ell(pkt[i][0], pkt[i][1], R), GELB, null); shape(c, ell(pkt[i][0] - R * 0.25, pkt[i][1] - R * 0.3, R * 0.36), "#fff6c2", null); }
  // ruhige Scheibe hinter dem Ball; ihr Rand läuft ab wie die Restzeit der Rotphase
  glow(c, bx, by, 190, "255,240,222", 0.8); shape(c, ell(bx, by, HOF), "#fff", INK, 7); shape(c, ell(bx, by, HOF - 3), "#a99fd0", null); c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, HOF - 3, -PI / 2, -PI / 2 + TAU * (1 - f.k)); c.closePath(); c.fillStyle = ROT; c.fill(); shape(c, ell(bx, by, HOF - 17), lin(c, by - 75, by + 75, [[0, "#ffffff"], [1, "#d9f1f5"]]), INK, 5);
}
function vornA(c, s) {
  const f = phase(s.t); if (!f.rot) return; const [bx, by] = [s.b.x, s.b.y];
  // kleines Pausezeichen am Rand der Scheibe
  at(c, bx + HOF * 0.72, by - HOF * 0.72, 0, 1 + 0.05 * Math.sin(s.t * 6), () => { shape(c, ell(0, 0, 22), "#fff", INK, 6); for (const x of [-10, 2.5]) shape(c, box(x, -11, 7.5, 22, 2), INK, null); });
  // die Gegnerin rennt mit Staubwolke
  const q = s.p[1], w = i => { const [a, b] = streu(i + 3), r = 14 + a * 18; return [q.x - 66 - i * 24, G + 4 - r * 0.6 - b * 26 * (i / 7) - Math.abs(Math.sin(s.t * 6 + i)) * 5, r * (1 - i * 0.06)]; }; for (let i = 0; i < 7; i++) { const [x, y, r] = w(i); shape(c, ell(x, y, r), "#fff", INK, 9); } for (let i = 0; i < 7; i++) { const [x, y, r] = w(i); shape(c, ell(x, y, r - 1), "#fff", null); shape(c, ell(x + 2, y + r * 0.35, r * 0.6, r * 0.4), "#e3dcf6", null); }
  c.beginPath(); for (const [y, l] of [[-66, 84], [-94, 54]]) { c.moveTo(q.x - 84, G + y); c.lineTo(q.x - 84 - l, G + y); } strich(c, 16, INK); strich(c, 7, "#fff");
}

// ---------- Kopf: Ampelina ----------
const ampelina = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0; c.save(); c.translate(x, y); c.scale(dir, 1);
    // Lampenkamm: erst der gemeinsame weiße Rand
    for (const q of LAMPEN(m, t)) if (!q.lose) { c.beginPath(); c.arc(q.x * r, q.y * r, r * (q.R + 0.07), 0, TAU); strich(c, lw * 2.8, "#fff"); }
    BALKEN(c, r); strich(c, lw * 3.8, "#fff"); for (const s of [-1, 1]) { ARM(c, r, s); strich(c, r * 0.17 + lw * 3.8, "#fff"); TASTER(c, r, s); strich(c, lw * 3.4, "#fff"); }
    K.blob(c, () => HAUS(c, r), GRN, lw * 1.1, true);
    c.restore();
  },
  face: {
    eye: "std", eyeS: 1.16, eyeY: 0.04, eyeGap: 1.08, brow: "none", blushCol: "#ff6a5c",
    mouth(c, ch, x, y, r, dir, lw, o, P) { const m = P.mood, X = P.fx, Y = y + r * 0.33;
      for (const s of [-1, 1]) {                                                 // Brauen je Stimmung, dazu zwei Wimpern
        const ex = X + s * P.gap, h = P.ey - P.es * { "": 1.36, happy: 1.0, sad: 1.3, angry: 1.14 }[m], q = { "": 0.05, happy: 0.05, sad: -0.45, angry: 0.5 }[m] * P.es, bg = { "": 0.5, happy: 0.4, sad: 0.12, angry: 0 }[m] * P.es;
        c.beginPath(); c.moveTo(ex - s * P.es * 0.72, h + q); c.quadraticCurveTo(ex, h - bg, ex + s * P.es * 0.78, h - q); strich(c, lw * 1.5, "#2c1710");
        if (m !== "happy") { c.beginPath(); c.moveTo(ex + s * P.es * 0.74, P.ey - P.es * 0.42); c.lineTo(ex + s * P.es * 1.12, P.ey - P.es * 0.66); c.moveTo(ex + s * P.es * 0.8, P.ey - P.es * 0.1); c.lineTo(ex + s * P.es * 1.2, P.ey - P.es * 0.16); strich(c, lw * 0.7, INK); }
      }
      if (!m) { shape(c, ell(X, Y + r * 0.02, r * 0.1, r * 0.12), "#7a1f2b", INK, lw * 0.8); return; }                    // überrascht: kleines Oh
      if (m === "happy") { shape(c, q => { q.moveTo(X - r * 0.34, Y - r * 0.12); q.quadraticCurveTo(X, Y - r * 0.02, X + r * 0.34, Y - r * 0.12); q.quadraticCurveTo(X + r * 0.24, Y + r * 0.25, X, Y + r * 0.25); q.quadraticCurveTo(X - r * 0.24, Y + r * 0.25, X - r * 0.34, Y - r * 0.12); q.closePath(); }, "#7a1f2b", INK, lw * 0.8); inside(c, box(X - r * 0.3, Y - r * 0.1, r * 0.6, r * 0.38, 0), () => { c.fillStyle = "#ff7f8c"; c.beginPath(); c.ellipse(X, Y + r * 0.2, r * 0.14, r * 0.085, 0, 0, TAU); c.fill(); }); c.beginPath(); c.moveTo(X - r * 0.24, Y - r * 0.05); c.quadraticCurveTo(X, Y + r * 0.03, X + r * 0.24, Y - r * 0.05); strich(c, lw * 0.9, "#fff"); return; }
      K.mouthStd(c, X, Y + r * 0.08, r, dir, lw, m, 1.05); },
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0; c.save(); c.translate(x, y); c.scale(dir, 1);
    // dunkle Locken lugen oben aus dem Gehäuse
    inside(c, ell(0, 0, r * 0.98), () => { shape(c, q => { q.moveTo(-r, -r * 0.42); for (let i = 0; i < 6; i++) { const a = -r + i * r / 3; q.quadraticCurveTo(a + r / 6, -r * (0.36 + 0.08 * Math.sin(i * 2)), a + r / 3, -r * (0.6 + 0.06 * (i % 2))); } q.lineTo(r, -r * 1.2); q.lineTo(-r, -r * 1.2); q.closePath(); }, "#3a2019", INK, lw * 0.9); c.beginPath(); for (const a of [-0.5, 0.02, 0.5]) c.arc(a * r, -r * 0.76, r * 0.1, 3.6, 5.6), c.moveTo((a + 0.3) * r, -r * 0.7); strich(c, lw * 0.7, "#7a4a35"); });
    // Gehäuse mit runder Öffnung deckt den Kopfrand ab
    // kurze Stahlarme, an denen die Taster fest am Gehäuse sitzen
    for (const s of [-1, 1]) { ARM(c, r, s); strich(c, r * 0.17 + lw * 1.7, INK); strich(c, r * 0.17, "#d5cfe8"); }
    HAUS(c, r); c.arc(0, 0, r * 0.93, 0, TAU, true); c.fillStyle = lin(c, -r * 1.2, r * 1.1, [[0, GRNH], [0.3, GRN], [1, GRND]]); c.fill("evenodd");
    c.beginPath(); c.arc(0, 0, r * 0.93, 0, TAU); strich(c, lw, INK); c.beginPath(); c.arc(0, 0, r * 1.0, PI * 0.72, PI * 1.28); strich(c, lw * 0.6, "rgba(190,255,230,.55)");
    for (const [a, b] of [[-0.9, 0.8], [0.9, 0.8]]) shape(c, ell(a * r, b * r, r * 0.07), GRNH, INK, lw * 0.6);
    HAUS(c, r); strich(c, lw * 1.1, INK);
    // Ohrringe: gelbe Fußgängertaster
    for (const s of [-1, 1]) { TASTER(c, r, s); c.fillStyle = lin(c, -r * 0.1, r * 0.5, [[0, "#ffe678"], [0.5, GELB], [1, GELBD]]); c.fill(); strich(c, lw, INK); const x = s * r * 1.45, y = r * 0.2; shape(c, ell(x, y, r * 0.11), m === "sad" ? "#8d8aa6" : "#fff", INK, lw * 0.6); c.beginPath(); zug(c, [[x - r * 0.035 * s, y - r * 0.065], [x + r * 0.04 * s, y], [x - r * 0.035 * s, y + r * 0.065]]); strich(c, lw * 0.7, INK); }
    // dunkler Lampenbalken: darauf strahlt die leuchtende Lampe
    BALKEN(c, r); c.fillStyle = lin(c, -r * 1.75, -r * 0.95, [[0, "#14504a"], [1, "#08282c"]]); c.fill(); strich(c, lw * 1.1, INK);
    // drei Lampen mit Schirmen, die leuchtende zuletzt und am größten
    for (const q of LAMPEN(m, t).sort((a, b) => a.an - b.an)) {
      if (q.lose) { const a = Math.sin(t * 2.6) * 0.12; shape(c, ell(q.x0 * r, -r * 1.24, r * 0.3, r * 0.13), INK, INK, lw * 0.6); for (const [w, col] of [[lw * 2.3, INK], [lw * 1.0, "#ffb01f"]]) { c.beginPath(); c.moveTo(q.x0 * r, -r * 1.26); c.bezierCurveTo(r * 1.1, -r * 1.9, r * 1.62, -r * 1.5, q.x * r, q.y * r - r * 0.36); strich(c, w, col); } at(c, q.x * r, q.y * r, 0.35 + a, 1, () => { shape(c, ell(0, 0, r * 0.4), null, "#fff", lw * 3); shape(c, ell(0, 0, r * 0.38), GRND, INK, lw); lampe(c, 0, 0, r * 0.31, q.f, 0, { lw: lw * 0.85 }); }); continue; }
      shape(c, ell(q.x * r, q.y * r, r * (q.R + 0.07)), "#0c3638", INK, lw);
      lampe(c, q.x * r, q.y * r, r * q.R, q.f, q.an, { lw: lw * 0.85, klapp: q.klapp, neig: q.neig, voll: true });
    }
    c.restore();
  },
};
const HAUS = (c, r) => { c.beginPath(); c.roundRect(-r * 1.08, -r * 1.2, r * 2.16, r * 2.2, [r * 0.3, r * 0.3, r * 0.5, r * 0.5]); }, BALKEN = (c, r) => { c.beginPath(); c.roundRect(-r * 1.24, -r * 1.72, r * 2.48, r * 0.74, r * 0.3); };
const TASTER = (c, r, s) => { c.beginPath(); c.roundRect(s * r * 1.45 - r * 0.17, -r * 0.1, r * 0.34, r * 0.6, r * 0.11); }, ARM = (c, r, s) => { c.beginPath(); c.moveTo(s * r * 1.08, r * 0.2); c.lineTo(s * r * 1.34, r * 0.2); };
/** Lampen je Stimmung: froh Grün, wütend Rot mit geklappten Schirmen, sonst Gelb; traurig alle aus, eine hängt am Kabel */
const LAMPEN = (m, t) => [["r", -0.74], ["n", 0], ["g", 0.74]].map(([f, x], i) => { const y = -1.38; if (m === "sad" && i === 2) return { f, x0: x, x: 1.42, y: -0.72, lose: true, an: 0 }; const an = { "": f === "n", happy: f === "g", angry: f === "r", sad: false }[m] ? 1 : 0; return { f, x, y: an ? y - 0.05 : y, R: an ? 0.45 : 0.27, an, klapp: m === "angry" ? 1 : m === "sad" ? 0.55 : 0, neig: m === "angry" ? [0.42, 0, -0.42][i] : 0 }; });

// ---------- Super: drei Lichtringe ----------
const RING = [[M - 290, 428, 92], [M + 30, 418, 130], [M + 452, 424, 172]];
function lichtring(c, [x, y, R], vorn, hell, t) {
  c.save(); c.beginPath(); c.rect(vorn ? x : x - 400, y - 400, 400, 800); c.clip(); const rx = R * 0.42, e = (k, w, col) => { c.beginPath(); c.ellipse(x, y, rx * k, R * k, 0, 0, TAU); strich(c, w, col); }; const w = R * 0.2;
  e(1, w * 1.9 + 14, INK); e(1, w * 1.9, GRN); e(1.05, w * 0.5, GRNH); e(0.97, w * 1.0, INK); e(0.97, w * 0.72, hell ? GRUEN : "#1fb877"); e(0.97, w * 0.28, hell ? "#e2ffee" : "#8ff5c4"); c.restore();
}
const SBX = M + 150, SBY = 418;
const superbild = {
  zeit: 1, arena: "weltarena", chars: ["idee", "nala"],
  lage: t => ({ p: [{ x: M - 560, dir: 1, mood: "happy", kick: 0.45 }, { x: M - 130, dir: -1, mood: "sad", h: 0 }], b: { x: SBX + (t - 1) * 700, y: SBY, a: t * 9, vx: 0, vy: 0 } }),
  hinten(c, s) {
    const t = s.t, bx = s.b.x; RING.forEach((q, i) => { glow(c, q[0], q[1], q[2] * 1.9, "60,245,160", i < 2 ? 0.75 : 0.4); });
    RING.forEach((q, i) => lichtring(c, q, false, i < 2, t));
    // Spur: wird mit jedem Ring breiter und heller
    const X0 = M - 500, b = x => (x < RING[0][0] ? mix(5, 15, (x - X0) / (RING[0][0] - X0)) : x < RING[1][0] ? mix(15, 32, (x - RING[0][0]) / (RING[1][0] - RING[0][0])) : mix(32, 46, smooth((x - RING[1][0]) / 46))) * Math.sqrt(Math.max(0, 1 - Math.max(0, (x - bx + 34) / 60) ** 2)), y = x => mix(540, SBY + 8, eo((x - X0) / 250)), pf = (k, ende) => q => { const o = [], u = []; for (let i = 0; i <= 90; i++) { const x = mix(X0, ende, i / 90), w = b(x) * k * smooth(i / 14); o.push([x, y(x) - w]); u.push([x, y(x) + w]); } zug(q, o); u.reverse().forEach(([x, y]) => q.lineTo(x, y)); q.closePath(); };
    shape(c, pf(1, bx + 26), null, INK, 14); shape(c, pf(1, bx + 26), linX(c, X0, bx, [[0, "#1fae74"], [0.36, "#1fc981"], [0.6, GRUEN], [1, "#7dffc6"]]), null); shape(c, pf(0.5, bx + 14), linX(c, X0, bx, [[0, "#6fe3b0"], [0.4, "#b9ffdd"], [1, "#fff"]]), null);
    // Tempopfeile auf dem Rest der Bahn
    for (let i = 0; i < 4; i++) { const x = bx + 78 + i * 64 + (i > 2 ? 90 : 0); at(c, x, SBY + i * 3, 0, 1, () => { c.beginPath(); zug(c, [[-14, -26], [12, 0], [-14, 26]]); strich(c, 20, INK); strich(c, 10, i ? "#fff" : GRUEN); }); }
  },
  vorn(c, s) {
    RING.forEach((q, i) => lichtring(c, q, true, i < 2, s.t));
    const q = s.p[1]; c.beginPath(); for (const [a, b] of [[-0.75, 0], [-0.3, 1], [0.15, 0]]) { c.moveTo(q.x + 74 + b * 6, G - 62 + a * 60); c.lineTo(q.x + 100 + b * 14, G - 66 + a * 84); } strich(c, 13, INK); strich(c, 6, "#fff");
  },
};

// ---------- Schuh: Minibus ----------
// Halbschuh mit klarer Ferse, Einstieg, Lasche und Spitze; dazu nur ein großes Fenster, ein Scheinwerfer und zwei Räder
const TIEF = 0.34;                                                                // sitzt so tief, dass Kinn und Gehäuse frei bleiben
const BUS = c => { c.beginPath(); c.moveTo(-1.06, 0.4); c.bezierCurveTo(-1.2, 0, -1.08, -0.42, -1.16, -0.82); c.quadraticCurveTo(-1.1, -0.96, -0.9, -0.9); c.quadraticCurveTo(-0.52, -0.7, -0.16, -0.82); c.lineTo(0.04, -0.94); c.quadraticCurveTo(0.24, -0.98, 0.34, -0.82); c.bezierCurveTo(0.52, -0.58, 0.8, -0.42, 1.14, -0.36); c.bezierCurveTo(1.74, -0.28, 2.04, -0.06, 2.02, 0.4); c.closePath(); };
const RAD = (c, x, r = 0.29) => { c.beginPath(); c.arc(x, 0.6, r, 0, TAU); }, RAEDER = [-0.56, 1.3], SOHLE = c => { c.beginPath(); c.roundRect(-1.2, 0.24, 3.34, 0.34, 0.16); };
const schuh = {
  outline: s => [BUS, SOHLE, ...RAEDER.map(x => c => RAD(c, x))].map(f => () => { s.c.save(); s.c.translate(0, TIEF); f(s.c); s.c.restore(); }),
  draw(s, t, lw) {
    const c = s.c, st = (w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }, lehn = 0.14 + 0.08 * Math.sin((t || 0) * 4);
    c.save(); c.translate(0, TIEF);
    BUS(c); c.fillStyle = lin(c, -1.05, 0.4, [[0, "#fff08a"], [0.35, GELB], [0.75, GELB], [1, GELBD]]); c.fill();
    c.save(); BUS(c); c.clip();
    c.beginPath(); c.moveTo(-1.3, -1.1); c.lineTo(-0.9, -1.1); c.quadraticCurveTo(-0.52, -0.6, -0.1, -0.74); c.lineTo(0, -1.2); c.lineTo(0.5, -1.2); c.lineTo(0.42, -0.7); c.quadraticCurveTo(0.1, -0.72, 0, -0.64); c.quadraticCurveTo(-0.6, -0.52, -1.3, -0.8); c.closePath(); c.fillStyle = "#f0394a"; c.fill(); st(lw * 0.45, INK);   // roter Bund mit Lasche
    c.beginPath(); c.arc(2.05, 0.5, 0.98, 0, TAU); c.fillStyle = "#fffbe8"; c.fill(); st(lw * 0.5, INK); c.restore();                                       // helle Zehenkappe
    // ein großes Fenster mit drei Fahrgästen, die sich beim Schuss zurücklehnen
    const F = () => { c.beginPath(); c.roundRect(-0.9, -0.46, 1.22, 0.54, 0.16); }; F(); c.fillStyle = "#d9ccff"; c.fill(); c.save(); F(); c.clip();
    [[-0.65, "#ffcf9e"], [-0.29, "#8a5236"], [0.07, "#ffb3a0"]].forEach(([x, h]) => { c.save(); c.translate(x, 0.12); c.rotate(-lehn); c.beginPath(); c.arc(0, -0.24, 0.165, 0, TAU); st(lw * 0.7, INK); c.fillStyle = h; c.fill(); c.beginPath(); c.arc(0.02, -0.27, 0.033, 0, TAU); c.arc(0.1, -0.27, 0.033, 0, TAU); c.fillStyle = INK; c.fill(); c.restore(); }); c.restore(); F(); st(lw * 0.7, INK);
    BUS(c); st(lw, INK);
    // zwei Schnürsenkel
    for (const [x, y] of [[0.44, -0.7], [0.74, -0.5]]) { c.beginPath(); c.moveTo(x - 0.13, y + 0.13); c.lineTo(x + 0.1, y - 0.07); st(lw * 2.1, INK); st(lw * 1.0, "#fff"); }
    SOHLE(c); c.fillStyle = lin(c, 0.24, 0.58, [[0, "#fff"], [0.6, "#fff"], [1, "#cfc8e6"]]); c.fill(); st(lw, INK);
    c.beginPath(); c.arc(1.5, -0.12, 0.27, 0, TAU); c.fillStyle = "#fff"; c.fill(); st(lw * 0.75, INK); c.beginPath(); c.arc(1.58, -0.12, 0.12, 0, TAU); c.fillStyle = INK; c.fill();
    for (const x of RAEDER) { RAD(c, x); c.fillStyle = "#38345a"; c.fill(); st(lw, INK); RAD(c, x, 0.12); c.fillStyle = "#efecf7"; c.fill(); }
    c.restore();
  },
};

// ---------- Ball: ein Auto, das nie ankommt ----------
// Ein Motiv: großes rotes Auto auf heller Kugel, darunter ein breites Straßenband, das beim Rollen unter ihm weg läuft
const ball = { shade: 0.45,
  under(c, r) { c.beginPath(); c.arc(0, 0, r * 1.24, 0, TAU); c.fillStyle = "#fff"; c.fill(); },
  draw(c, r, s) {
    const a = s.a || 0; c.lineJoin = c.lineCap = "round"; c.fillStyle = lin(c, -r, r * 0.5, [[0, "#fffdf2"], [1, "#ffe9b0"]]); c.fillRect(-r, -r, 2 * r, 2 * r);
    const p = () => { c.beginPath(); c.moveTo(-r * 1.2, r * 0.46); c.quadraticCurveTo(0, r * 0.74, r * 1.2, r * 0.46); }; c.lineCap = "butt"; c.fillStyle = "#4fcb62"; c.fillRect(-r, r * 0.6, 2 * r, r);
    p(); strich(c, r * 0.64, INK); p(); strich(c, r * 0.54, "#918bb8"); p(); c.setLineDash([r * 0.34, r * 0.26]); c.lineDashOffset = a * r; strich(c, r * 0.11, "#fff"); c.setLineDash([]); c.lineCap = "round";
    at(c, 0, r * 0.46 + Math.sin(a * 6) * r * 0.012, 0, 1, () => autoS(c, r * 1.62, "#ff2f3e", { lw: r * 0.1 }));
  },
  over(c, r) { c.beginPath(); c.arc(0, 0, r * 0.99, 0, TAU); strich(c, r * 0.17, INK); },
};

// ---------- Rahmen: Ringstraße ----------
function rahmen(c, f, x, y, r, t, lw, layer) {
  // nur Straße, drei Autos und Ampel; innen eine ruhige helle Fläche für den Kopf
  const m = 1.62, weg = a => [Math.cos(a) * r * m, Math.sin(a) * r * m], kreis = () => { c.beginPath(); c.arc(0, 0, r * m, 0, TAU); }, b = r * 0.34;
  c.save(); c.translate(x, y);
  if (layer === "back") {
    kreis(); strich(c, b + lw * 4, "#fff"); strich(c, b + lw * 2, INK); shape(c, ell(0, 0, r * (m - 0.17)), lin(c, -r * 1.4, r * 1.4, [[0, "#ffb79a"], [0.55, "#ffd9b8"], [1, "#fff1d6"]]), INK, lw);
    kreis(); strich(c, b, ASPD); strich(c, b * 0.8, ASP); c.lineCap = "butt"; c.setLineDash([r * m * TAU / 36, r * m * TAU / 36]); kreis(); strich(c, r * 0.065, "#fff"); c.setLineDash([]); c.lineCap = "round"; c.restore(); return;
  }
  // Takt: bei Rot steht die Schlange, bei Grün eine Runde
  const p = t % 4, rot = p < 1.7, fahrt = rot ? 0 : smooth((p - 1.7) / 2.3) * TAU, A = -0.62;
  [[2.95, TUERK], [3.55, GELB], [4.15, "#ff4d55"]].forEach(([a0, col], i) => { const a = a0 + (rot ? 0 : clamp(fahrt - (2 - i) * 0.06, 0, TAU)), [u, v] = weg(a); at(c, u, v, a + PI / 2, 1, () => { c.translate(0, r * 0.17); autoS(c, r * 0.78, col, { lw: lw * 0.85, brems: rot ? 0.6 : 0 }); }); });
  // Ampel steht rechts oben an der Haltelinie
  const [ax, ay] = weg(A - 0.12);
  at(c, ax, ay - r * 0.48, 0, 1, () => { shape(c, box(-r * 0.24, 0, r * 0.48, r * 0.96, r * 0.13), null, "#fff", lw * 3); ampel(c, r * 0.96, { r: rot ? 1 : 0, g: rot ? 0 : 1 }, lw * 0.8); });
  c.restore();
}

// ---------- Toranimation: Halteverbot ----------
const slab = (c, w, h) => { shape(c, poly([[-w / 2, 0], [w / 2, 0], [w / 2 - 10, h], [w / 2 - 34, h + 9], [-w / 2 + 30, h + 5], [-w / 2 + 8, h]]), lin(c, 0, h, [[0, "#7c7796"], [1, ASPD]]), INK, 5); const n = 5, b = w / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? "#a9a4c2" : "#fff"; c.fillRect(-w / 2 + i * b, -7, b, 11); } shape(c, box(-w / 2, -8, w, 13, 3), null, INK, 5); };
function kissen(c, w) { shape(c, q => { q.moveTo(-w / 2, -26); q.quadraticCurveTo(0, -34, w / 2, -26); q.quadraticCurveTo(w / 2 + 10, -12, w / 2, 2); q.quadraticCurveTo(0, 8, -w / 2, 2); q.quadraticCurveTo(-w / 2 - 10, -12, -w / 2, -26); q.closePath(); }, lin(c, -30, 4, [[0, "#ffb3cf"], [1, "#e75f92"]]), INK, 5); for (const s of [-1, 1]) shape(c, ell(s * (w / 2 + 3), -26, 6), GELB, INK, 4); }
/** Abschleppwagen, fährt nach +x, 0,0 = Boden Mitte; tip: Kranspitze in eigenen Koordinaten */
function laster(c, { t, tip, froh = 0, roll = 0, ladung }) {
  // Kran hinter dem Fahrerhaus
  const f = [34, -132], [tx, ty] = tip, a = Math.atan2(ty - f[1], tx - f[0]), l = Math.hypot(tx - f[0], ty - f[1]);
  shape(c, poly([[4, -66], [66, -66], [52, -140], [18, -140]]), lin(c, -140, -66, [[0, ORA], [1, ORAD]]), INK, 6);
  at(c, f[0], f[1], a, 1, () => { shape(c, poly([[-22, -17], [l, -10], [l + 8, 0], [l, 10], [-22, 17]]), GELB, INK, 6); inside(c, poly([[-22, -17], [l, -10], [l, 10], [-22, 17]]), () => { c.beginPath(); for (let x = 10; x < l; x += 46) { c.moveTo(x, 20); c.lineTo(x + 22, -20); } strich(c, 15, "#3a3560"); }); shape(c, poly([[-22, -17], [l, -10], [l + 8, 0], [l, 10], [-22, 17]]), null, INK, 6); shape(c, ell(l, 0, 11), "#efecf7", INK, 5); });
  shape(c, ell(f[0], f[1], 15), "#efecf7", INK, 5);
  // Ladefläche
  shape(c, box(-222, -76, 300, 24, 7), lin(c, -76, -52, [[0, "#ffb45a"], [1, ORAD]]), INK, 6); shape(c, box(-206, -54, 330, 22, 5), "#3a3560", INK, 5);
  inside(c, box(-222, -76, 300, 24, 7), () => { c.beginPath(); for (let x = -230; x < 90; x += 40) { c.moveTo(x, -50); c.lineTo(x + 20, -78); } strich(c, 10, "rgba(255,255,255,.55)"); }); shape(c, box(-222, -76, 300, 24, 7), null, INK, 6);
  ladung?.();
  // bulliges Fahrerhaus mit gutmütigen Scheinwerferaugen
  const H = q => { q.moveTo(74, -44); q.lineTo(74, -178); q.quadraticCurveTo(76, -206, 104, -206); q.lineTo(158, -206); q.quadraticCurveTo(178, -206, 186, -184); q.lineTo(202, -132); q.bezierCurveTo(250, -128, 262, -106, 262, -76); q.lineTo(262, -44); q.closePath(); };
  shape(c, H, lin(c, -206, -44, [[0, "#ffb562"], [0.35, ORA], [0.75, ORA], [1, ORAD]]), INK, 7);
  shape(c, poly([[96, -184], [154, -184], [178, -128], [96, -128]]), lin(c, -184, -128, [[0, "#6a58b0"], [1, "#d6c9ff"]]), INK, 6); c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); zug(c, [[112, -130], [126, -182], [138, -182], [124, -130]]); c.fill();
  c.beginPath(); c.moveTo(88, -116); c.lineTo(88, -56); strich(c, 4, "rgba(120,40,0,.4)"); shape(c, box(96, -112, 24, 8, 3), "#fff", INK, 3);
  shape(c, box(104, -226, 40, 20, 9), GELB, INK, 5); glow(c, 124, -222, 60, "255,220,90", 0.5 + 0.3 * Math.sin(t * 12));
  for (const [x, r] of [[196, 23], [246, 21]]) { shape(c, ell(x, -96, r, r * 1.1), "#fffbe2", INK, 5); if (froh > 0.5) { c.beginPath(); c.arc(x, -92, r * 0.5, PI * 1.1, PI * 1.9); strich(c, 6, INK); } else { c.fillStyle = INK; c.beginPath(); c.arc(x - 6, -95, r * 0.46, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 3, -99, r * 0.16, 0, TAU); c.fill(); } }
  shape(c, box(180, -62, 94, 22, 10), "#efecf7", INK, 6); c.beginPath(); c.arc(222, -74, 15, 0.2, PI - 0.2); strich(c, 5, INK);
  for (const x of [-150, -84, 172]) { shape(c, ell(x, -30, 32), "#38345a", INK, 7); shape(c, ell(x, -30, 15), "#efecf7", INK, 4); at(c, x, -30, roll, 1, () => { c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.moveTo(0, -9); c.lineTo(0, 9); strich(c, 4, INK); }); }
}
/** Die Falschparkerin rutscht im Trefferblitz in die Parkbucht vor dem Tor */
const PLATZ = 330, parkt = (x, t) => mix(x, PLATZ, smooth(t / 0.14)), RAMM = 0.24;
const tor = {
  name: "Halteverbot", satz: "Wer vor dem Tor parkt, wird abgeholt, mit Kissen und Aussicht.", momente: [0.5, 0.96, 1.26], probe: { pos: [1130, 386] },
  szene: {
    dur: K.ENDE, still: 1.25, hoch: 385, ball: true, react: { opp: ["aufgeladen", 0], me: ["parkhilfe", 0] },
    reaktionen: { aufgeladen: () => ({ sc: 0.001, dy: 6000, feet: true }), parkhilfe: () => ({ sc: 0.001, dy: 6000, feet: true }) },
    start(s, a) { a.shake(10); },
    back(c, s, a) {
      const t = s.t, e = aus(s, 0.16), tor0 = s.dir > 0 ? GOAL_W : W - GOAL_W, X = i => (s.pos[i] - tor0) * s.dir / s.gr, XG = parkt(X(1 - s.i), t), r = 54 / s.gr, col2 = s.i ? K.COL.p1 : K.COL.p2;
      const rein = eo((t - 0.59) / 0.2), hebt = smooth((t - 0.8) / 0.14), dreh = smooth((t - 0.98) / 0.12), weg = smooth((t - 1.06) / 0.14);
      const x0 = mix(mix(XG + 1250, XG + 292, rein), XG + 415, weg);
      einmal(s, "ramm", RAMM, () => { a.shake(14); }); einmal(s, "auf", 0.8, () => a.shake(8));
      feld(c, s, () => {
        c.globalAlpha *= e;
        // Trefferblitz hinter dem Tor
        const bl = back(t / 0.14) * (1 - smooth((t - 0.54) / 0.16)); if (bl > 0.02) for (const [k, col] of [[1, "#fff"], [0.8, GELB], [0.5, ORA]]) shape(c, K.star(-52, -112, 176 * k * bl, 300 * k * bl, 13, 0.12 + t * 0.2), col, k === 1 ? INK : null, 9);
        // Parkbucht: von Anfang an um die Gegnerin gezeichnet; später die Lücke im Boden
        const auf = hebt > 0.02, ma = smooth(t / 0.12); at(c, XG, 0, 0, mix(1.3, 1, ma), () => {
          c.globalAlpha *= ma; const P = poly([[-122, -46], [122, -46], [142, 34], [-142, 34]]); shape(c, P, auf ? "#565173" : "#7a749c", INK, 15); shape(c, P, null, "#fff", 9);
          if (auf) { inside(c, P, () => { c.fillStyle = "rgba(20,12,60,.35)"; c.fillRect(-150, -46, 300, 15); }); } else inside(c, poly([[-114, -39], [114, -39], [132, 27], [-132, 27]]), () => { c.beginPath(); for (let i = -3; i < 4; i++) { c.moveTo(i * 52 - 14, 40); c.lineTo(i * 52 + 26, -50); } strich(c, 13, "rgba(255,210,58,.62)"); });
        });
        // Ladung: Zebrastreifen, Kissen, Gegner
        const hub = Math.min(hebt, 1), lx = mix(XG, x0 - 118, dreh), ly = mix(mix(4, -118, hub), -84, smooth((dreh - 0.5) / 0.5)) - Math.sin(dreh * PI) * 34, schw = (1 - dreh) * hub * Math.sin(t * 9) * 0.05, sitz = smooth((t - 1.06) / 0.08);
        const mood = t < 1.06 ? "" : "happy", look = t < RAMM ? -PI / 2 : t < 0.55 ? 0 : t < 1.06 ? (t < 0.8 ? -PI / 2 : PI / 2) : 0;
        const schirmAuf = smooth((t - 1.08) / 0.1), fall = clamp((t - 0.08) / (RAMM - 0.08), 0, 1) ** 2, S0 = -520 * (1 - fall), zitter = t > RAMM ? Math.sin((t - RAMM) * 70) * 0.12 * Math.max(0, 1 - (t - RAMM) / 0.3) : 0;
        const gegner = () => {
          at(c, lx, ly, schw, 1, () => {
            if (hebt > 0.01) slab(c, 196, 24); if (sitz > 0) at(c, 0, -8, 0, sitz, () => kissen(c, r * 2.1)); const y = -r - 8 - sitz * 24;
            // das Schild steht neben ihm auf dem Zebrastreifen und fährt am Ende als schräges Fähnchen am Heck mit
            const wo = [mix(-92, -112, schirmAuf), mix(6, 8, schirmAuf) + S0], sx = mix(-92, -152, schirmAuf) + zitter * 150, sy = mix(-168, -112, schirmAuf) + S0, sr = mix(52, 36, schirmAuf);
            if (t < 0.6 && fall >= 1) { shape(c, poly([[-120, 6], [-108, -8], [-100, 2], [-92, -12], [-84, 2], [-74, -8], [-64, 6], [-92, 16]]), ASPD, INK, 5); }
            K.rohr(c, q => { q.moveTo(...wo); q.lineTo(sx, sy); }, 9, "#e9e5f5"); at(c, sx, sy, schirmAuf * -0.3, 1, () => schild(c, sr, 5));
            K.drawHead(c, s.gegner, 0, y, r, { dir: t < 0.9 ? -1 : 1, mood, look, t }); if (sitz < 0.5) K.drawWornShoe(c, undefined, 0, y + r * 1.02, r * 0.4, -1, col2, 0, t); else K.drawWornShoe(c, undefined, r * 0.62, y + r * 1.12, r * 0.4, 1, col2, -0.2, t);
            if (schirmAuf > 0.3) { const w = Math.sin(t * 17) * 0.3; K.rohr(c, q => { q.moveTo(r * 0.96, y + r * 0.2); q.quadraticCurveTo(r * 1.5, y + r * 0.1, r * 1.55 + w * 20, y - r * 0.55); }, 11, "#fff"); at(c, r * 1.55 + w * 20, y - r * 0.68, w, 1, () => { c.beginPath(); for (const q of [-0.55, -0.12, 0.3]) { c.moveTo(0, 0); c.lineTo(Math.sin(q) * 26, -Math.cos(q) * 26); } strich(c, 18, INK); strich(c, 9, "#fff"); shape(c, ell(0, 0, 14), "#fff", INK, 5); c.beginPath(); for (const q of [-0.55, -0.12, 0.3]) { c.moveTo(0, 0); c.lineTo(Math.sin(q) * 25, -Math.cos(q) * 25); } strich(c, 9, "#fff"); }); }
          });
        };
        // Schatten und Wagen
        if (rein > 0.01) K.schatten(c, x0 + 20, 250, 0.28, 5); if (!auf) K.schatten(c, XG, r, 0.3, 3);
        const klapp = smooth((t - 1.08) / 0.12), greif = smooth((t - 0.7) / 0.1), tw = mix(XG, x0 - 118, dreh), th = mix(-352, -340, dreh), tx = mix(mix(x0 - 200, tw, greif), x0 - 214, klapp), ty = mix(mix(-210, th, greif), -112, klapp);
        if (rein > 0.01) at(c, x0, -Math.abs(Math.sin(t * 22)) * 2, 0, 1, () => laster(c, { t, tip: [tx - x0, ty], froh: t > 1.06 ? 1 : 0, roll: x0 / 32 }));
        // Seil mit vier Strängen
        if (t > 0.72 && t < 1.12) { const ho = smooth((t - 0.72) / 0.08) * (1 - smooth((t - 1.07) / 0.05)), sy = mix(ty + 20, ly - r * 2.75, ho); c.beginPath(); c.moveTo(tw, ty + 8); c.lineTo(tw, sy); strich(c, 13, INK); strich(c, 5, "#efecf7"); if (hebt > 0 && dreh < 0.9) { c.beginPath(); for (const d of [-94, 94]) { c.moveTo(lx, sy); c.lineTo(lx + d, ly); } strich(c, 12, INK); strich(c, 5, "#efecf7"); } shape(c, ell(tw, sy, 13), ROT, INK, 5); }
        gegner();
        // Aufprall: Staubwolken und Splitter rund um den Schildfuß
        const st = (t - RAMM) / 0.42; if (st > 0 && st < 1) {
          const w = eo(st), sx = XG - 92; for (const rand of [true, false]) for (const [d, h, q] of [[-1, 4, 23], [-0.55, 14, 17], [0.55, 14, 17], [1, 4, 23], [-1.45, 0, 13], [1.45, 0, 13]]) { const R = q * (0.75 + w * 0.5) * (1 - smooth((st - 0.55) / 0.45)); if (R > 1) shape(c, ell(sx + d * (26 + w * 34), 8 - h - w * 12, R), "#fff", rand ? INK : null, 9); }
          for (const [vx, vy] of [[-150, -210], [-70, -280], [80, -270], [160, -190]]) { const z = st * 0.42; at(c, sx + vx * z * 1.3, -8 + vy * z + 620 * z * z, st * 7, 1, () => shape(c, poly([[-9, -6], [7, -9], [10, 5], [-5, 9]]), ASP, INK, 4)); }
          if (st < 0.75) { c.beginPath(); for (const a of [-2.5, -2.05, -1.09, -0.64]) { c.moveTo(sx + Math.cos(a) * 70, -168 + Math.sin(a) * 70); c.lineTo(sx + Math.cos(a) * 98, -168 + Math.sin(a) * 98); } strich(c, 15, INK); strich(c, 7, "#fff"); }
        }
      });
    },
    front(c, s) {
      const t = s.t, e = aus(s, 0.16), tor0 = s.dir > 0 ? GOAL_W : W - GOAL_W, XG = parkt((s.pos[1 - s.i] - tor0) * s.dir / s.gr, t), park = smooth((t - 1.02) / 0.18), rb = 42;
      feld(c, s, () => {
        c.globalAlpha *= e;
        // der Schütze hüpft vor dem Abschleppwagen zur Seite und winkt ihn durch
        const r = 54 / s.gr, x0 = (s.pos[s.i] - tor0) * s.dir / s.gr, platz = XG + mix(292, 415, smooth((t - 1.06) / 0.14)) + 262 + 104, hup = smooth((t - 0.62) / 0.16), sx = mix(x0, Math.max(x0, platz), hup), sy = -r - Math.sin(hup * PI) * 80 - Math.abs(Math.sin(t * 11)) * 8;
        K.schatten(c, sx, r, 0.3, 3); K.drawHead(c, s.ch, sx, sy, r, { dir: -1, mood: "happy", look: PI, t }); K.drawWornShoe(c, "weltschuh", sx, sy + r * 1.02, r * 0.4, -1, K.COL.p1, 0, t);
        if (t > 0.94) { shape(c, poly([[XG - 116, -28], [XG + 116, -28], [XG + 134, 28], [XG - 134, 28]]), "#46416a", null); }
        // Ball parkt rückwärts ein: kommt aus dem Tor, rollt haargenau in die Mitte
        const tr = back(t / 0.12), bx = mix(-40, XG, park), by = mix(-122, -rb + 14, smooth(park)) - Math.sin(park * PI) * 170; if (park > 0.98) K.schatten(c, XG, 40, 0.4, 8);
        K.drawBall(c, s.skin, bx, by, rb * mix(0.7, 1, clamp(tr, 0, 1)), -bx / rb, 1, null, { t });
        if (park > 0 && park < 0.98) { c.beginPath(); for (const y of [-20, 0, 20]) { c.moveTo(bx - 60, by + y - 14); c.lineTo(bx - 104, by + y - 34); } strich(c, 12, INK); strich(c, 5, "#fff"); }
        // der Igel weist mit zwei Kellen ein
        const da = back((t - 1.0) / 0.12); if (t > 1.0) at(c, XG - 206, 14, 0, 1, () => { K.schatten(c, 0, 60, 0.28, 3); const k = park > 0.98, w = Math.sin(t * 15) * 0.22; igel(c, 1.1 * da, { t, kellen: k ? [0.5 + w * 0.3, -0.75 - w * 0.3] : [0.9 + w, 0.1 + w], kelleAn: true, zu: k, lw: 5 }); });
      });
    },
  },
};

// ---------- Startseite ----------
const H1 = bez([[[-60, 330], [160, 300], [270, 128], [560, 150]], [[560, 150], [840, 172], [960, 306], [1340, 250]]]), H2 = bez([[[-60, 120], [260, 90], [420, 300], [760, 296]], [[760, 296], [1010, 292], [1060, 120], [1340, 78]]]);
const RX = 548, RY = 118, CY = 566;
/** Wegweiser: Pfeilschild, Spitze nach +x */
function weiser(c, l, h, col, lw = 6) { shape(c, poly([[-l / 2, -h / 2], [l / 2 - h * 0.55, -h / 2], [l / 2 + h * 0.1, 0], [l / 2 - h * 0.55, h / 2], [-l / 2, h / 2]]), lin(c, -h / 2, h / 2, [[0, K.shade(col, 0.22)], [0.4, col], [1, K.shade(col, -0.18)]]), INK, lw); shape(c, poly([[-l / 2 + 9, -h / 2 + 9], [l / 2 - h * 0.6, -h / 2 + 9], [l / 2 - h * 0.12, 0], [l / 2 - h * 0.6, h / 2 - 9], [-l / 2 + 9, h / 2 - 9]]), null, "rgba(255,255,255,.85)", 4); c.beginPath(); c.moveTo(-l * 0.28, 0); c.lineTo(l * 0.18, 0); c.moveTo(l * 0.04, -h * 0.17); c.lineTo(l * 0.19, 0); c.lineTo(l * 0.04, h * 0.17); strich(c, h * 0.12, "#fff"); }
function taube(c, s, t) { c.save(); c.scale(s, s); const L = 5;
  shape(c, q => { q.moveTo(-58, 6); q.quadraticCurveTo(-30, -14, 0, -12); q.quadraticCurveTo(30, -14, 58, 6); q.quadraticCurveTo(40, 26, 0, 26); q.quadraticCurveTo(-40, 26, -58, 6); q.closePath(); }, lin(c, -12, 26, [[0, "#d99a4a"], [1, "#8a5226"]]), INK, L); c.beginPath(); for (const [a, b, d, e] of [[-46, 6, -14, 18], [-20, 2, 12, 20], [6, 4, 38, 14], [-52, 2, -66, -8], [50, 2, 68, -4]]) { c.moveTo(a, b); c.lineTo(d, e); } strich(c, 4, "#5d3418");
  c.translate(0, Math.sin(t * 2) * 1.2); shape(c, q => { q.moveTo(-58, -18); q.quadraticCurveTo(-30, -18, -18, -36); q.quadraticCurveTo(4, -58, 20, -50); q.quadraticCurveTo(48, -30, 30, -4); q.quadraticCurveTo(0, 8, -30, -2); q.closePath(); }, lin(c, -56, 0, [[0, "#d9e2f5"], [1, "#8fa0cc"]]), INK, L); shape(c, q => { q.moveTo(-40, -14); q.quadraticCurveTo(-10, -36, 14, -22); q.quadraticCurveTo(0, -2, -40, -14); q.closePath(); }, "#7486b8", INK, L * 0.8);
  shape(c, ell(24, -60, 19), lin(c, -80, -40, [[0, "#dfe7f8"], [1, "#9db0d8"]]), INK, L); inside(c, box(4, -52, 42, 14, 4), () => { shape(c, ell(24, -46, 18, 7), "#4fd0a4", null); }); shape(c, poly([[41, -64], [56, -57], [41, -53]]), ORA, INK, L * 0.8); c.beginPath(); c.arc(30, -62, 5, 0.15, PI - 0.15); strich(c, 4, INK); c.restore(); }
const HERZ = (c, x, y, s) => { shape(c, q => { q.moveTo(x, y + s); q.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.8, y - s * 1.2, x, y - s * 0.35); q.bezierCurveTo(x + s * 0.8, y - s * 1.2, x + s * 1.6, y - s * 0.2, x, y + s); q.closePath(); }, ROT, INK, 4); };
/** Ort auf dem Kreisel; links vorn weicht die Straße dem Wegweiser mit der Taube aus */
const kreisel = a => { const d = Math.atan2(Math.sin(a - 2.86), Math.cos(a - 2.86)), k = 1 - 0.13 * Math.exp(-((d / 0.24) ** 2)); return [640 + Math.cos(a) * RX * 0.84 * k, CY + Math.sin(a) * RY * 0.83 * k]; };
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round"; himmel(c, 0, 0, 1280, 520); glow(c, 640, 380, 520, "255,232,180", 0.95); shape(c, ell(640, 372, 218), lin(c, 160, 560, [[0, "#fff3c4"], [1, "#ffb07a"]]), null);
  wolke(c, 190, 60, 1, 0.35); wolke(c, 1080, 60, 1.1, 0.3);
  haeuser(c, -20, 1300, 500, 130, 300, 29, "#b85fa6", "#e8808a", "255,240,190", "rgba(110,44,130,.35)");
  for (const x of [100, 420, 1000]) pfeiler(c, x, ort(H2, (x + 60) / 1400)[1] + 20, 500, 20, "#b99be6", "#8f78cf", "#5a3f96", 3);
  hochstrasse(c, H2, 32, { hell: "#e3d6ff", mitte: "#b8a0ea", tief: "#8d74cc", lw: 3.5, linie: "#5a3f96", striche: "rgba(255,255,255,.75)" });
  for (let i = 0; i < 6; i++) { const [x, y, a] = ort(H2, (i / 6 + t * 0.03) % 1); at(c, x, y, a, 1, () => autoS(c, 30, FARBEN[(i * 2 + 1) % 6], { lw: 2.4, licht: 0.8 })); }
  haeuser(c, -30, 1300, 500, 60, 150, 83, "#7d57b0", "#9a66ac", "255,222,140", "rgba(70,34,120,.5)");
  for (const x of [170, 1010]) pfeiler(c, x, ort(H1, (x + 60) / 1400)[1] + 26, 520, 30, LAV, LAVD);
  hochstrasse(c, H1, 48, { lw: 4.5 }); for (let i = 0; i < 6; i++) { const [x, y, a] = ort(H1, (i / 6 + 0.06 + t * 0.045) % 1); at(c, x, y + 5, a, 1, () => autoS(c, 48, FARBEN[(i + 2) % 6], { lw: 3, licht: 1 })); }
  { const [x, y, a] = ort(H1, (0.715 + (t - 2) * 0.045 + 10) % 1); at(c, x, y + 6, a, 0.36, () => laster(c, { t, tip: [-214, -112], froh: 1, roll: t * 5, ladung: () => {
    c.save(); c.translate(-96, -78); K.rohr(c, q => { q.moveTo(62, 0); q.lineTo(62, -190); }, 9, "#fff"); shape(c, q => { q.moveTo(-60, -176); q.quadraticCurveTo(62, -300, 184, -176); q.closePath(); }, "#fff", INK, 11); inside(c, q => { q.moveTo(-60, -176); q.quadraticCurveTo(62, -300, 184, -176); q.closePath(); }, () => { c.fillStyle = "#ff5a86"; for (const x0 of [-60, 38, 136]) c.fillRect(x0, -300, 49, 140); }); shape(c, q => { q.moveTo(-60, -176); q.quadraticCurveTo(62, -300, 184, -176); q.closePath(); }, null, INK, 11);
    kissen(c, 130); K.drawHead(c, "nala", 0, -84, 62, { dir: 1, mood: "happy", t }); const w = Math.sin(t * 7) * 10; K.rohr(c, q => { q.moveTo(-58, -70); q.quadraticCurveTo(-104, -80, -112 + w, -126); }, 15, "#fff"); shape(c, ell(-112 + w, -138, 22), "#fff", INK, 9); c.restore();
  } })); }
  // Platz mit Zebrastreifen, Kreisverkehr
  c.fillStyle = lin(c, 470, 720, [[0, "#8f83b8"], [1, "#d9d3ea"]]); c.fillRect(0, 478, 1280, 242); c.beginPath(); c.moveTo(0, 478); c.lineTo(1280, 478); strich(c, 6, INK);
  c.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { c.beginPath(); const x = 640 + s * (560 + i * 34), y = 700; zug(c, [[x, 660], [x + 18, 660], [x + s * 26 + 20, 720], [x + s * 26, 720]]); c.fill(); }
  shape(c, ell(640, CY + 12, RX + 12, RY + 12), "#fff", INK, 8); shape(c, ell(640, CY + 4, RX, RY), lin(c, CY - RY, CY + RY, [[0, "#565270"], [1, ASP]]), INK, 6);
  c.beginPath(); for (let i = 0; i <= 120; i++) c.lineTo(...kreisel(i / 120 * TAU)); c.setLineDash([30, 22]); strich(c, 6, "#fff"); c.setLineDash([]);
  // Lichterkette: Autos mit Lichtschweif, hintere Hälfte zuerst
  const N = 15, wagen = vorn => { for (let i = 0; i < N; i++) { const a = i / N * TAU + t * 0.22 - 0.11, [x, y] = kreisel(a); if ((Math.sin(a) > 0.12) !== vorn) continue; const re = Math.sin(a) < 0, sc = mix(34, 62, (Math.sin(a) + 1) / 2), [x2, y2] = kreisel(a - 0.2); c.beginPath(); c.moveTo(x2, y2); c.quadraticCurveTo(...kreisel(a - 0.1), x, y); strich(c, sc * 0.2, "rgba(255,205,90,.55)"); glow(c, x + (re ? 1 : -1) * sc * 0.6, y - 8, sc * 0.8, "255,240,170", 0.8); at(c, x, y + sc * 0.16, 0, 1, () => { c.scale(re ? 1 : -1, 1); autoS(c, sc, FARBEN[i % 6], { lw: 3.2, licht: 0.7 }); }); } };
  wagen(false);
  // Verkehrsinsel mit Blumenbeet in Ballform
  const IY = 536; shape(c, ell(640, IY + 14, 322, 68), "#b8b2d2", INK, 7); shape(c, ell(640, IY, 322, 66), "#fff", INK, 6); shape(c, ell(640, IY - 1, 304, 59), lin(c, IY - 60, IY + 60, [[0, "#3fae58"], [1, "#6fe07c"]]), INK, 4);
  inside(c, ell(640, IY, 300, 57), () => { const r = K.rng(5), fl = (x, y, col, q) => { c.fillStyle = col; c.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.moveTo(x, y); c.ellipse(x + Math.cos(a) * q * 0.6, y + Math.sin(a) * q * 0.32, q * 0.5, q * 0.32, 0, 0, TAU); } c.fill(); c.fillStyle = GELB; c.beginPath(); c.ellipse(x, y, q * 0.3, q * 0.18, 0, 0, TAU); c.fill(); };
    const eck = (ox, oy, R, a0) => Array.from({ length: 5 }, (_, k) => [ox + Math.cos(a0 + k / 5 * TAU) * R, oy + Math.sin(a0 + k / 5 * TAU) * R * 0.2]), P = [eck(640, IY, 118, PI / 2), ...[0, 1, 2, 3, 4].map(k => { const a = PI / 2 + k / 5 * TAU; return eck(640 + Math.cos(a) * 262, IY + Math.sin(a) * 50, 74, a); })];
    c.beginPath(); for (let k = 0; k < 5; k++) { const a = PI / 2 + k / 5 * TAU; c.moveTo(640 + Math.cos(a) * 118, IY + Math.sin(a) * 23.6); c.lineTo(640 + Math.cos(a) * 262, IY + Math.sin(a) * 52); } strich(c, 9, "#2b7f48");
    for (let i = 0; i < 120; i++) { const a = r(0, TAU), q = Math.sqrt(r()); fl(640 + Math.cos(a) * 296 * q, IY + Math.sin(a) * 55 * q, "#fff", 11); } for (const p of P) { shape(c, poly(p), "#6a3fb0", INK, 4); inside(c, poly(p), () => { const mx = p.reduce((n, q) => n + q[0] / 5, 0), my = p.reduce((n, q) => n + q[1] / 5, 0); for (let i = 0; i < 26; i++) fl(mx + r(-120, 120), my + r(-22, 22), i % 2 ? "#a77bff" : "#8a55e0", 14); }); } });
  // Wegweiser: alle vier zeigen auf den Kopf
  const pfahl = (x, y0, y1) => { K.schatten(c, x, 30, 0.35, y1 + 2); shape(c, box(x - 8, y0, 16, y1 - y0, 5), linX(c, x - 8, x + 8, [[0, "#fff"], [1, "#a9a4c2"]]), INK, 5); };
  pfahl(196, 214, 604); at(c, 226, 262, 0.05, 1, () => weiser(c, 268, 82, GRN, 7)); at(c, 232, 366, -0.05, 1, () => weiser(c, 208, 58, BLAU, 6)); 
  pfahl(984, 300, 520); at(c, 950, 330, 0.08, 1, () => { c.scale(-1, 1); weiser(c, 176, 52, ORA, 6); }); at(c, 956, 400, -0.06, 1, () => { c.scale(-1, 1); weiser(c, 156, 46, "#8f5fe0", 6); });
  at(c, 186, 200, 0.03, 1, () => taube(c, 0.98, t)); HERZ(c, 256, 122 + Math.sin(t * 2) * 5, 11);
  // rechts die große Ampel in Grün
  K.schatten(c, 1174, 60, 0.35, 664); shape(c, box(1162, 480, 24, 184, 6), linX(c, 1162, 1186, [[0, GRNH], [1, GRND]]), INK, 6); shape(c, box(1132, 646, 84, 22, 8), GRN, INK, 6); glow(c, 1174, 440, 330, "60,245,160", 0.62); at(c, 1174, 132, 0, 1, () => ampel(c, 366, { g: 1 }, 6.5));
  K.schatten(c, 640, 92, 0.4, 532); h.kopf(640, 376, 116, { look: 0, mood: "happy" }); h.ball(822, 520, 40);
  wagen(true);
  // Umleitung um die Taube
  for (const [x, y] of [[150, 618], [238, 622]]) at(c, x, y, 0, 1, () => { shape(c, box(-17, -5, 34, 9, 3), ORAD, INK, 4); shape(c, poly([[-12, -5], [-4, -38], [4, -38], [12, -5]]), ORA, INK, 4); c.beginPath(); c.moveTo(-7, -18); c.lineTo(7, -18); strich(c, 7, "#fff"); });
  at(c, 118, 672, -0.03, 0.88, () => { for (const x of [-62, 62]) shape(c, box(x - 6, -8, 12, 50, 3), "#efecf7", INK, 5); shape(c, box(-96, -52, 192, 58, 9), ORA, INK, 6); shape(c, box(-88, -44, 176, 42, 6), null, "#fff", 4); c.beginPath(); c.moveTo(-58, -14); c.lineTo(-34, -14); c.quadraticCurveTo(-24, -34, 0, -34); c.quadraticCurveTo(26, -34, 32, -14); c.lineTo(58, -14); strich(c, 9, INK); c.beginPath(); zug(c, [[46, -26], [62, -14], [46, -4]]); strich(c, 8, INK); });
  loewenzahn(c, 1240, 712, 0.95); 
}
export default {
  name: "Grüne Welle", satz: "Zeigt die Ampel Rot, bleibt der Ball in der Luft stehen. Köpfe dürfen weiterlaufen.", zeit: 3.5,
  arena, hinten: hintenA, vorn: vornA,
  lage: t => { const f = phase(t), x = ballX(t); return { p: [{ x: M - 60, dir: 1, mood: f.rot ? "" : "happy", kick: f.p > 1.8 && f.p < 2.3 ? 0.45 : 0 }, { x: f.p < ROT0 ? M + 380 : mix(M + 380, M + 640, clamp((f.p - ROT0) / 1.5, 0, 1)), dir: 1, mood: f.rot ? "angry" : "", kick: f.rot ? 0.4 + 0.3 * Math.sin(t * 16) : 0 }], b: { x, y: bahn(x), r: 48, a: x / 40, vx: 0, vy: 0 } }; },
  kopf: { name: "Ampelina", char: { skin: "#a9683f", hair: "#3a2019", acc: GRUEN }, stil: ampelina, superName: "Grüne Welle", superSatz: "Drei Lichtringe machen den Ball immer schneller. Vor dem ersten Ring ist er noch zu stoppen.", superFarbe: GRUEN, superbild },
  schuh, ball, rahmen, tor, knopf: GRUEN, start,
};
