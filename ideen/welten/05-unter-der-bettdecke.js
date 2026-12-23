// Unter der Bettdecke: eine Saison in einer alten Handkonsole. Drei Stoffe halten alles zusammen: grobe Pixel in vier Grüntönen,
// tomatenroter Kunststoff mit gelbem Steuerkreuz und cremeweißen Knöpfen, nachtblaue Sternchendecke.
import * as K from "../kit.js";
import { charById } from "/js/content/config.js";
const { INK, TAU, FT, G, M, W, GOAL_W, ell, shape, box, lin, linX, poly, star, at, at3, tiefe, mix, clamp, smooth, eo, back, inside, streu, glow, strich, rng, feld, aus, einmal } = K;

// ---------- Farbwelt ----------
const P = ["#e9f7a6", "#a9d653", "#4c9a41", "#164a3b"];              // vier Grüntöne, hell bis Tanne
const ROT = "#ee4530", ROTH = "#ff7d5e", ROTD = "#b3261f", ROTDD = "#7c1521", GELB = "#ffcf3a", GELBD = "#d9921a", CREME = "#fff3d6", CREMED = "#dcc59a";
const NACHT = "#1b2566", NACHTH = "#33429c", NACHTD = "#10163f", RAND = "#23204a";

// ---------- Pixel ----------
const F = { 0: P[0], 1: P[1], 2: P[2], 3: P[3], w: "#fbffe2", R: ROT, r: ROTH, D: ROTD, c: CREME, C: CREMED, n: INK, d: ROTDD };
const lager = new Map();
/** kleine Fläche, ein Bildpunkt = ein Klotz; einmal gemalt, dann hart vergrößert */
function pix(key, w, h, malen) {
  let l = lager.get(key); if (l) return l;
  l = document.createElement("canvas"); l.width = w; l.height = h; const g = l.getContext("2d");
  malen((x, y, b, t, f) => { g.fillStyle = F[f] || f; g.fillRect(Math.round(x), Math.round(y), b, t); }, g); lager.set(key, l); return l;
}
const sprite = (key, z) => pix(key, Math.max(...z.map(q => q.length)), z.length, p => z.forEach((q, j) => [...q].forEach((f, i) => f !== "." && f !== " " && p(i, j, 1, 1, f))));
const klotz = (c, l, x, y, k, kx = 1) => { c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); c.scale(k * kx, k); c.drawImage(l, 0, 0); c.restore(); };
const HERZ = [".RR.RR.", "RrRRRRR", "RRRRRRD", ".RRRRD.", "..RRD..", "...D..."];

const BAUM = (g, h) => p => { // eckiger Baum aus drei Stufenkästen, 15 breit
  p(5, h - 9, 5, 9, 3); p(6, h - 9, 2, 8, 2); p(8, h - 9, 1, 8, 3);
  [[0, h - 17, 15, 9], [2, h - 23, 11, 8], [4, h - 28, 7, 7]].forEach(([x, y, b, t]) => { p(x, y + 1, b, t - 2, 3); p(x + 1, y, b - 2, t, 3); });
  [[0, h - 17, 15, 9], [2, h - 23, 11, 8], [4, h - 28, 7, 7]].forEach(([x, y, b, t]) => { p(x + 1, y + 1, b - 2, t - 2, 2); p(x + 1, y + 1, Math.round(b * 0.55), 2, 1); p(x + 2, y + 3, 2, 1, 1); p(x + b - 4, y + t - 3, 2, 1, 3); });
};

// ---------- Stoff und Kunststoff ----------
const sternchen = (c, x, y, r, a = 0, f = GELB) => { c.fillStyle = f; c.beginPath(); star(x, y, r * 0.48, r, 5, a - 1.57)(c); c.fill(); };
/** Sternchendecke in einer Form; falten: Liste von [x0,y0, x1,y1, x2,y2, breite] */
function decke(c, pfad, falten, sterne, lw = 6) {
  shape(c, pfad, NACHT, INK, lw * 2); inside(c, pfad, () => {
    c.fillStyle = NACHT; c.fillRect(-900, -700, 4000, 2400);
    for (const [a, b, d, e, f, g, w] of falten) { c.lineCap = "round"; c.beginPath(); c.moveTo(a + w * 0.7, b); c.quadraticCurveTo(d + w * 0.7, e, f + w * 0.7, g); strich(c, w, NACHTD); c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); strich(c, w * 0.75, NACHTH); }
    for (const [x, y, r, a] of sterne) sternchen(c, x, y, r, a);
  });
  c.beginPath(); pfad(c); strich(c, lw, INK);
}
/** gelbes Steuerkreuz; kipp -1..1: welche Seite gedrückt ist */
function kreuz(c, x, y, r, kipp = 0, lw = 6) {
  const b = r * 0.36, p = q => { q.moveTo(-b, -r); q.lineTo(b, -r); q.lineTo(b, -b); q.lineTo(r, -b); q.lineTo(r, b); q.lineTo(b, b); q.lineTo(b, r); q.lineTo(-b, r); q.lineTo(-b, b); q.lineTo(-r, b); q.lineTo(-r, -b); q.lineTo(-b, -b); q.closePath(); };
  c.save(); c.translate(x, y); shape(c, ell(0, r * 0.08, r * 1.28), ROTD, null);
  c.save(); c.translate(0, r * 0.16); c.transform(1, -kipp * 0.05, 0, 1, 0, 0); shape(c, p, GELBD, INK, lw * 1.6); c.restore();
  c.transform(1 - Math.abs(kipp) * 0.05, kipp * 0.13, 0, 1, kipp * r * 0.03, 0); shape(c, p, GELB, INK, lw);
  inside(c, p, () => { c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-b, -r, 2 * b, r * 0.16); c.fillRect(-r, -b, r - b, r * 0.12); c.fillRect(b, -b, r - b, r * 0.12); if (kipp) { c.fillStyle = "rgba(160,80,0,.35)"; c.fillRect(kipp < 0 ? -r : b, -b, r - b, 2 * b); } });
  c.fillStyle = GELBD; for (const a of [0, 1, 2, 3]) { c.save(); c.rotate(a * TAU / 4); c.beginPath(); c.moveTo(0, -r * 0.8); c.lineTo(r * 0.15, -r * 0.56); c.lineTo(-r * 0.15, -r * 0.56); c.fill(); c.restore(); }
  shape(c, ell(0, 0, r * 0.16), GELBD, null); c.restore();
}
function knopf(c, x, y, r, tief = 0, lw = 6) {
  shape(c, ell(x, y + r * 0.08, r * 1.24), ROTD, null); shape(c, ell(x, y + r * 0.16, r), CREMED, INK, lw);
  const dy = tief * r * 0.13; shape(c, ell(x, y + dy, r), lin(c, y - r, y + r, [[0, "#fffdf2"], [1, tief ? CREMED : CREME]]), INK, lw); if (!tief) shape(c, ell(x - r * 0.3, y - r * 0.38, r * 0.34, r * 0.17, -0.5), "#fff", null);
}
/** Riesendaumen: Spitze bei 0,0, kommt aus +x. nagel oben */
function daumen(c, haut, pflaster, licht = 0) {
  const d = K.shade(haut, -0.2), p = q => { q.moveTo(900, -86); q.lineTo(520, -86); q.bezierCurveTo(330, -98, 250, -62, 160, -78); q.bezierCurveTo(60, -96, -52, -74, -54, 0); q.bezierCurveTo(-52, 74, 60, 92, 160, 74); q.bezierCurveTo(260, 62, 330, 104, 520, 104); q.lineTo(900, 104); q.closePath(); };
  shape(c, p, haut, INK, 14); inside(c, p, () => {
    c.fillStyle = d; c.beginPath(); c.moveTo(-60, 30); c.bezierCurveTo(20, 74, 90, 58, 160, 42); c.bezierCurveTo(260, 26, 330, 62, 540, 64); c.lineTo(920, 64); c.lineTo(920, 130); c.lineTo(-60, 130); c.fill();
    c.fillStyle = K.shade(haut, 0.28); c.beginPath(); c.ellipse(250, -62, 200, 15, 0.02, 0, TAU); c.fill();
  });
  // Nagel mit hellem Mond
  const n = q => { q.moveTo(-34, -6); q.bezierCurveTo(-36, -48, 10, -56, 54, -52); q.quadraticCurveTo(76, -48, 76, -8); q.quadraticCurveTo(76, 28, 54, 32); q.bezierCurveTo(10, 38, -34, 34, -34, -6); q.closePath(); };
  shape(c, n, "#ffe0d2", INK, 5); inside(c, n, () => { shape(c, ell(80, -9, 28, 40), "#fff4ec", null); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(8, -36, 34, 7, -0.05, 0, TAU); c.fill(); c.fillStyle = "#fffaf4"; c.beginPath(); c.ellipse(-38, -6, 13, 46, 0, 0, TAU); c.fill(); });
  c.beginPath(); for (const x of [150, 172, 192]) { c.moveTo(x, -40 + (x === 172 ? -10 : 0)); c.quadraticCurveTo(x + 12, -6, x, 26 + (x === 172 ? 8 : 0)); } strich(c, 5, d);
  if (pflaster) at(c, 262, -4, 0.1, 1, () => { const q = box(-46, -110, 92, 230, 20); shape(c, q, CREME, INK, 6); c.fillStyle = CREMED; for (let j = -1; j < 2; j++) for (const i of [-1, 1]) { c.beginPath(); c.arc(i * 28, j * 34, 5, 0, TAU); c.fill(); } sternchen(c, 0, 0, 30, 0, ROT); });
  if (licht) { inside(c, p, () => { c.fillStyle = linX(c, 60, 480, [[0, "rgba(20,16,70,0)"], [1, "rgba(20,16,70,.72)"]]); c.fillRect(-60, -120, 980, 260); c.beginPath(); p(c); strich(c, 34, `rgba(176,240,90,${0.3 * licht})`); strich(c, 20, `rgba(205,250,120,${0.75 * licht})`); }); c.beginPath(); p(c); strich(c, 7, INK); }
}
function taschenlampe(c, k = 1, an = true, kurz = false) { // Lichtaustritt bei 0,0, leuchtet nach +x
  c.save(); c.scale(k, k);
  shape(c, kurz ? box(-110, -25, 40, 50, 10) : box(-190, -25, 120, 50, 10), lin(c, -25, 25, [[0, ROTH], [0.5, ROT], [1, ROTD]]), INK, 6); if (!kurz) shape(c, box(-196, -28, 22, 56, 8), CREME, INK, 5); if (!kurz) shape(c, box(-140, -34, 34, 14, 6), GELB, INK, 4);
  c.beginPath(); for (const x of [-96, -86]) { c.moveTo(x, -18); c.lineTo(x, 18); } strich(c, 4, ROTD);
  shape(c, q => { q.moveTo(-74, -25); q.lineTo(-22, -46); q.lineTo(0, -46); q.lineTo(0, 46); q.lineTo(-22, 46); q.lineTo(-74, 25); q.closePath(); }, lin(c, -46, 46, [[0, "#fffdf2"], [0.5, CREME], [1, CREMED]]), INK, 6);
  shape(c, ell(0, 0, 13, 46), an ? "#fff6b8" : "#8890b8", INK, 6); c.restore();
}

// ---------- Arena ----------
const SX = 282, OBEN = -146;                                         // Bildschirmrand links (rechts gespiegelt) und oben
/** Takt von 12 s: 4 s nach links kippen, 4 s nach rechts, 4 s Schritte vor der Tür. kippung: -1 links gedrückt, 1 rechts */
const takt = t => (((t - 0.6) % 12) + 12) % 12;
const kippung = t => { const q = takt(t), s = q < 4 ? -1 : 1, u = q % 4; return q > 8 ? 0 : s * smooth(u / 0.35) * (1 - smooth((u - 2.6) / 0.35)); };
/** Schritte kommen: Lampe aus, 0..1 */
const dunkel = t => { const q = takt(t); return smooth((q - 8.6) / 0.25) * (1 - smooth((q - 11) / 0.3)); };
const KIPP = 0.19;
const seite = (c, d, fn) => { c.save(); if (d > 0) { c.translate(W, 0); c.scale(-1, 1); } fn(); c.restore(); };
/** Umriss einer roten Seitenbacke (links gezeichnet) */
const backe = (x0, g = 0) => q => { q.moveTo(x0, OBEN - 20); q.lineTo(SX + g, OBEN - 20); q.lineTo(SX + g, FT - 88); q.quadraticCurveTo(SX + g, FT - 12 + g, SX - 80, FT - 12 + g); q.lineTo(x0, FT - 12 + g); q.closePath(); };
/** Klotzbild mit selbst gezogener dunkler Kontur */
function pixU(key, w, h, malen, kontur = 3) {
  return pix(key, w, h, p => {
    const g = Array.from({ length: h }, () => Array(w).fill(null)); malen((x, y, b, t, f) => { for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) if (g[y + j] && x + i >= 0 && x + i < w) g[y + j][x + i] = f; });
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (g[j][i] !== null) p(i, j, 1, 1, g[j][i]); else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[j + b]?.[i + a] != null)) p(i, j, 1, 1, kontur); }
  });
}
const scheibe = (p, X, Y, r, f) => { for (let j = Math.floor(Y - r); j <= Y + r; j++) for (let i = Math.floor(X - r); i <= X + r; i++) if (Math.hypot(i - X, j - Y) <= r) p(i, j, 1, 1, typeof f === "function" ? f(i - X, j - Y) : f); };
/** Schnecke in zwei mittleren Grüntönen, damit sie hinter Ball und Köpfen bleibt; schaut nach rechts. angst: klammert sich fest */
const SA = "#5a9f47", SB = "#b4d968", SC = "#8dc054";
const schnecke = angst => pixU("schnecke" + angst, 50, 30, p => {
  p(3, 26, 31, 2, SB); p(2, 27, 33, 1, SC); p(23, 18, 12, 9, SB); p(24, 16, 10, 3, SB); p(33, 24, 3, 3, SB);
  p(24 + (angst ? 0 : 2), 8, 2, 9, SB); p(31, 8, 2, 9, SB);
  scheibe(p, 12, 16, 10.4, SC); scheibe(p, 12, 16, 7.6, SA); scheibe(p, 12, 16, 6.5, SB); scheibe(p, 12, 16, 3.7, SA); scheibe(p, 12, 16, 2.5, SC); p(6, 9, 4, 1, SB); p(5, 10, 2, 1, SB);
  for (const x of [24, 32]) { scheibe(p, x + 0.5, 5.5, 4.6, SA); scheibe(p, x + 0.5, 5.5, 3.6, "#d3ea8d"); if (angst) p(x + 1, 5, 2, 2, SA); else p(x + 1, 4, 2, 4, SA); }
  if (angst) { p(26, 20, 7, 4, SA); p(27, 21, 5, 1, "#d3ea8d"); p(35, 19, 12, 2, SB); p(35, 23, 12, 2, SB); p(46, 18, 3, 3, SB); p(46, 22, 3, 3, SB); } else { p(27, 21, 6, 1, SA); p(33, 20, 1, 1, SA); p(26, 20, 1, 1, SA); }
}, SA);
/** Seite der Schnecke am mittleren Baum: immer bergab, -1 links, 1 rechts; dazwischen kriecht sie hinüber */
const wo = t => { const q = takt(t); return q < 3 ? -1 : q < 4 ? mix(-1, 1, smooth(q - 3)) : q < 7.3 ? 1 : q < 11.4 ? mix(1, -1, smooth((q - 7.3) / 3.8)) : -1; };
const FERN = "#d3ea8d", FERNH = "#dff29f";
function landschaft(c, t, k, tor) { // eine einzige Schräge: Horizont, Boden, Bäume, Wolken, alles zusammen
  const g = K1, h = Math.abs(k);
  klotz(c, pix("himmel", 200, 50, p => { for (let j = 0; j < 50; j++) for (let i = 0; i < 200; i++) if (j < 26 ? (i + j) % 2 === 0 : j < 32 && i % 2 === 0 && j % 2 === 0) p(i, j, 1, 1, FERNH); }), M - 1200, -520, g);
  klotz(c, pix("sonne", 15, 15, p => scheibe(p, 7, 7, 7.3, "#fbffe2")), M + 262, -206, g);
  for (const [x, y, b] of [[-540, -100, 21], [-150, -196, 15], [480, -170, 25]]) klotz(c, pix("fw" + b, b, 9, p => { p(Math.round(b * 0.3), 0, Math.round(b * 0.4), 9, "w"); p(Math.round(b * 0.12), 3, Math.round(b * 0.74), 6, "w"); p(0, 5, b, 4, "w"); p(0, 7, b, 2, FERN); }), M + x + Math.round(Math.sin(t * 0.3 + x) * 3) * 6, y, g);
  klotz(c, pix("fern", 170, 30, p => { for (let i = 0; i < 170; i++) { const q = 12 + Math.round((5 * Math.sin(i * 0.085 + 1.2) + 2 * Math.sin(i * 0.21)) / 2) * 2; p(i, 30 - q, 1, q, FERN); } }), M - 85 * g, BODEN - 30 * g + 14, g);
  // Boden: glatte Kante mit Grasbüscheln, damit man die Schräge sofort liest
  c.fillStyle = P[2]; c.fillRect(M - 1300, BODEN, 2600, 700); c.fillStyle = P[1]; c.fillRect(M - 1300, BODEN + 10, 2600, 26); c.fillStyle = P[3]; c.fillRect(M - 1300, BODEN, 2600, 10);
  for (let i = -30; i < 30; i++) { const [u, v] = streu(i + 60), x = M + i * 42 + u * 20; c.fillStyle = P[1]; c.fillRect(x, BODEN + 36, 10 + Math.floor(v * 3) * 10, 10); if (v > 0.55) { c.fillStyle = P[3]; c.fillRect(x, BODEN + 70 + v * 40, 20, 10); } }
  if (!tor) { // Schnecke hängt mit beiden Ärmchen am Stamm, sonst rutscht sie weg
    const S = 9, o = wo(t), fest = h > 0.4, sr = Math.abs(o) < 1 ? (takt(t) < 4 ? 1 : -1) : -o, zug = fest ? Math.sin(t * 7) * 5 : 0, X = M + BX + o * (250 + zug) * (fest ? 1 : 0.94);
    c.save(); c.translate(X, BODEN + 5 - (fest ? 0 : Math.abs(Math.sin(t * 5)) * 10)); c.scale(sr, 1); klotz(c, schnecke(fest), -19 * S, -28.4 * S, S);
    if (fest) for (let i = 0; i < 5; i++) { const u = (t * 1.8 + i / 5) % 1, q = 24 - u * 13, a = -165 - u * 90, b = -12 - Math.sin(u * 2.4) * (26 + i * 8); c.fillStyle = SA; c.fillRect(a - q / 2 - 4, b - q / 2 - 4, q + 8, q + 8); c.fillStyle = i % 2 ? SB : P[1]; c.fillRect(a - q / 2, b - q / 2, q, q); }
    c.restore();
  }
  for (const [x, q] of [[-480, 9], [BX, 11], [500, 8]]) klotz(c, pix("baum", 15, 30, BAUM(1, 30)), M + x - 7.5 * q, BODEN + 10 - 30 * q, q);
  if (!tor && h > 0.4) { const o = -Math.sign(wo(t)); c.fillStyle = SA; for (const y of [-84, -48]) c.fillRect(M + BX - o * 30 - (o > 0 ? 4 : 32), BODEN + y, 36, 27); c.fillStyle = SB; for (const y of [-80, -44]) c.fillRect(M + BX - o * 30 - (o > 0 ? 0 : 28), BODEN + y, 28, 19); }
}
const BX = 190;
const K1 = 12, BODEN = 216;
/** Deckenbogen über Oberkante und beide Seiten (linke Hälfte; rechts gespiegelt gezeichnet) */
const bogen = x0 => q => { q.moveTo(M + 90, -420); q.lineTo(M + 90, -196); q.quadraticCurveTo(640, -190, 500, -196); q.quadraticCurveTo(400, -160, 300, -168); q.quadraticCurveTo(232, -104, 152, -92); q.quadraticCurveTo(116, -10, 62, 34); q.quadraticCurveTo(72, 160, 46, 226); q.quadraticCurveTo(96, 296, 150, FT + 6); q.quadraticCurveTo(66, 470, 34, 620); q.quadraticCurveTo(0, 680, -20, 780); q.lineTo(x0 - 40, 780); q.lineTo(x0 - 40, -420); q.closePath(); };
const BSTERN = [[36, -30, 15, 0.2], [24, 96, 11, -0.3], [34, 186, 14, 0.5], [210, -190, 15, 0.4], [330, -220, 12, -0.2], [430, -236, 16, 0.1], [260, -248, 9, 0], [530, -232, 10, 0.6], [44, 300, 12, 0.2], [80, 372, 13, -0.4], [22, 440, 10, 0.3], [150, -240, 11, 0.3], [30, 560, 12, 0]];
function deckenbogen(c, x0, d) {
  const p = bogen(x0); c.beginPath(); c.rect(x0 - 60, -430, M + 61 - x0, 1300); c.clip(); c.save(); c.translate(10, 14); c.beginPath(); p(c); c.fillStyle = "rgba(8,6,34,.45)"; c.fill(); c.restore();
  shape(c, p, NACHT, INK, 13); inside(c, p, () => {
    c.fillStyle = NACHT; c.fillRect(x0 - 60, -430, 1200, 1300);
    const S = [M, -760]; for (let i = 0; i < 22; i++) { const a = -1.45 + i * 0.068, z = q => [S[0] + Math.sin(q) * 2200, S[1] + Math.cos(q) * 2200]; for (const [b, e, f] of [[a, a + 0.034, "#28357f"], [a + 0.055, a + 0.068, NACHTD]]) { c.beginPath(); c.moveTo(...S); c.lineTo(...z(b)); c.lineTo(...z(e)); c.closePath(); c.fillStyle = f; c.fill(); } }
    c.beginPath(); p(c); for (let w = 84; w > 12; w -= 8) strich(c, w, `rgba(168,230,96,${w < 24 ? 0.22 : 0.055})`); // Schirmlicht auf dem Saum
    BSTERN.forEach(([x, y, r, a], i) => { if (d < 0 || i !== 0) sternchen(c, x, y, r, a, "#f6c945"); });
  });
  c.beginPath(); p(c); strich(c, 6, INK);
}
/** Guckloch in der Decke: Türspalt mit zwei Pantoffelschatten; nah 0..1 = Schritte sind da */
function tuerspalt(c, x, y, nah, t, auf = 0) { // auf 0..1: Tür geht einen Spalt auf
  at(c, x, y, 0, 1, () => {
    const p = q => { q.moveTo(-66, 62); q.quadraticCurveTo(-60, -34, 0, -74); q.quadraticCurveTo(60, -34, 66, 62); q.closePath(); };
    shape(c, p, "#141237", INK, 8); inside(c, p, () => {
      shape(c, box(-40, -90, 80, 124, 2), "#3a3572", INK, 4); shape(c, ell(28, -8, 5), GELB, null); if (auf) { c.fillStyle = "#fff0a8"; c.fillRect(-40, -90, 34 * auf, 126); glow(c, -20, -20, 70, "255,226,130", 0.8 * auf); } glow(c, 0, 36, 80, "255,214,110", 0.75 + 0.2 * nah, 0.6);
      c.fillStyle = "#fff0a8"; c.fillRect(-40, 24, 80, 13); c.fillStyle = "rgba(255,216,110,.6)"; c.beginPath(); c.moveTo(-40, 37); c.lineTo(40, 37); c.lineTo(60, 70); c.lineTo(-60, 70); c.fill();
      for (const s of [-1, 1]) { const o = s * 15 + nah * Math.sin(t * 6) * 2; c.fillStyle = "#1c1638"; c.beginPath(); c.moveTo(o - 11, 37); c.quadraticCurveTo(o - 12, 22, o, 21); c.quadraticCurveTo(o + 12, 22, o + 11, 37); c.lineTo(o + 14 + s * 5, 70); c.lineTo(o - 14 + s * 5, 70); c.fill(); }
    });
    c.beginPath(); c.moveTo(-68, 64); c.quadraticCurveTo(-62, -36, 0, -76); c.quadraticCurveTo(62, -36, 68, 64); strich(c, 15, INK); strich(c, 7, "#4a5cc4");
  });
}
/** Rasen: breite Klotzbahnen mit Linien, dreht und schert mit der Kippung k, damit Mittellinie und Bahnen sichtbar mitneigen */
function rasen(b, R, k) {
  b.save(); b.translate(M, 560); b.transform(1, 0, k * RSCHER, 1, 0, 0); b.rotate(k * RKIPP); b.translate(-M, -560);
  const zei = [], X0 = R.x0 - 90, X1 = R.x1 + 90; for (let y = FT, h = 11; y < R.y1 + 80; y += h, h *= 1.07) zei.push([y, h]);
  zei.forEach(([y, h]) => { const q = tiefe(y + h / 2), br = 154 * q; for (let i = Math.floor((X0 - M) / br) - 1; i < (X1 - M) / br + 1; i++) { b.fillStyle = (i + 400) % 2 ? "#69a341" : "#7eb74e"; b.fillRect(Math.round(M + i * br), y, br + 1.5, h + 1); } });
  const Z = rng(9); for (let i = 0; i < 40; i++) { const y = zei[Math.floor(Z() * zei.length)], x = M + Z(-1, 1) * 900; b.fillStyle = i % 2 ? "#6ca33f" : "#8cc258"; b.fillRect(x, y[0], 24 * tiefe(y[0]), y[1]); }
  const lx = (x, y0, y1) => zei.forEach(([y, h]) => { if (y >= y0 && y < y1) b.fillRect(Math.round(at3(x, y + h / 2) / 5) * 5 - 5 * tiefe(y), y, 10 * tiefe(y), h + 1); });
  const ly = (y, x0, x1, h = 7) => b.fillRect(at3(x0, y), y, at3(x1, y) - at3(x0, y), h);
  b.fillStyle = P[3]; b.fillRect(X0, FT - 4, X1 - X0, 9); b.fillStyle = "#c6e58c"; ly(FT + 6, 112, W - 112, 6); lx(M, FT + 6, R.y1 + 80); for (const s of [0, 1]) { const X = x => (s ? W - x : x); lx(X(112), FT + 6, R.y1); lx(X(330), 400, R.y1); b.fillRect(Math.min(at3(X(112), 400), at3(X(330), 400)), 398, Math.abs(at3(X(330), 400) - at3(X(112), 400)) + 8, 7); }
  for (let a = 0; a < 72; a++) { const w = a / 72 * TAU, y = 560 + Math.sin(w) * 92, x = M + Math.cos(w) * 205; b.fillRect(Math.round(x / 10) * 10 - 6, Math.round(y / 8) * 8 - 4, 13, 9); }
  b.fillRect(M - 14, 552, 28, 14); b.restore();
  // Schirmlicht in der Mitte, Nacht an den Rändern, nur auf dem (geneigten) Rasen
  b.save(); { const y = q => FT - 4 + (q - M) * Math.tan(k * RKIPP); b.beginPath(); b.moveTo(X0, y(X0)); b.lineTo(X1, y(X1)); b.lineTo(X1, R.y1 + 80); b.lineTo(X0, R.y1 + 80); b.clip(); }
  const g = b.createRadialGradient(M, 430, 200, M, 430, 900); g.addColorStop(0, "rgba(220,255,130,.12)"); g.addColorStop(0.38, "rgba(20,40,70,0)"); g.addColorStop(1, "rgba(10,14,60,.9)"); b.fillStyle = g; b.fillRect(R.x0, FT - 90, R.x1 - R.x0, R.y1 - FT + 90);
  b.fillStyle = lin(b, 600, 730, [[0, "rgba(12,16,62,0)"], [1, "rgba(10,14,60,.62)"]]); b.fillRect(R.x0, 600, R.x1 - R.x0, 140); b.restore();
}
const RKIPP = 0.075, RSCHER = 0.1;
/** Torjubel läuft: Zeit seit dem Tor, sonst -1 */
const jubel = s => (SZ && s.st && s.st.ph === "goal" ? SZ.t : -1);
const arena = {
  bg(b, R) { b.fillStyle = P[2]; b.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); rasen(b, R, 0); },
  mid(c, s) {
    const t = s.t, J = jubel(s), tj = J >= 0, k = tj ? 0 : kippung(t), du = tj ? 0 : dunkel(t), x0 = Math.min(s.x0 ?? 0, 0) - 40, x1 = W - x0, auf = tj ? smooth((J - 0.98) / 0.1) : 0;
    // ---- Bildschirm: alles darin kippt um denselben Winkel
    c.fillStyle = P[2]; c.fillRect(x0, FT - 14, x1 - x0, 130);
    inside(c, q => { q.rect(SX - 30, OBEN, W - 2 * SX + 60, FT - OBEN - 14); q.rect(x0, FT - 14, x1 - x0, 110); }, () => {
      c.fillStyle = P[0]; c.fillRect(x0, -320, x1 - x0, 700); c.save(); c.translate(M, 120); c.rotate(k * KIPP); c.translate(-M, -120); landschaft(c, t, k, tj); c.restore();
      if (tj) { c.fillStyle = "rgba(15,58,47,.84)"; c.fillRect(x0, -320, x1 - x0, 760); } // Schirm wird tannengrün: Bühne für das Wort aus Klötzen
      c.fillStyle = "rgba(22,74,59,.05)"; for (let y = -280; y < FT; y += 12) c.fillRect(x0, y, x1 - x0, 3);
      klotz(c, sprite("bat", ["333333333333.", "3wwwwwwwwww3.", "3RRwwwwwwww33", "3RRwwwwwwww33", "3RRwwwwwwww33", "3wwwwwwwwww3.", "333333333333."]), SX + 34, OBEN + 26, 9);
    });
    rasen(c, { x0, x1, y0: -330, y1: 760 }, k);
    // ---- Gehäuse, fast im Dunkeln: nur die Kante am Schirm bekommt Licht
    c.fillStyle = "#6d1a2c"; c.fillRect(x0, -330, x1 - x0, 330 + OBEN - 20); c.fillStyle = RAND; c.fillRect(SX - 10, OBEN - 24, W - 2 * SX + 20, 24); c.fillStyle = INK; c.fillRect(SX - 10, OBEN - 28, W - 2 * SX + 20, 5);
    for (const d of [-1, 1]) seite(c, d, () => {
      c.beginPath(); c.moveTo(SX + 18, OBEN - 2); c.lineTo(SX + 66, OBEN - 2); c.quadraticCurveTo(SX + 18, OBEN, SX + 18, OBEN + 50); c.closePath(); c.fillStyle = RAND; c.fill();
      shape(c, backe(x0 - 20, 20), RAND, INK, 8); shape(c, backe(x0 - 20), linX(c, 40, SX, [[0, "#5a1433"], [0.4, "#9c2230"], [0.85, "#cf3a2b"], [1, "#ee5a3c"]]), INK, 6);
      inside(c, backe(x0 - 20), () => { c.fillStyle = "#c9ee74"; c.fillRect(SX - 9, OBEN - 10, 6, 420); c.fillStyle = lin(c, FT - 130, FT, [[0, "rgba(40,10,50,0)"], [1, "rgba(40,10,50,.7)"]]); c.fillRect(x0 - 20, FT - 130, 400, 140); });
      c.fillStyle = "#8c1f2b"; c.fillRect(x0, OBEN - 60, SX - 13 - x0, 44);
    });
    c.fillStyle = "#c9ee74"; c.fillRect(SX + 30, OBEN - 34, W - 2 * SX - 60, 5);
    const li = Math.max(0, -k), re = Math.max(0, k), KX = 180, KY = 40, R1 = 78;
    kreuz(c, KX, KY, R1, k, 7);
    if (Math.abs(k) > 0.3) { // gedrückte Taste leuchtet
      const d = Math.sign(k), b = R1 * 0.36; glow(c, KX + d * R1 * 0.68, KY, 92, "255,240,130", 0.95); shape(c, q => { q.moveTo(KX + d * R1 * 0.28, KY - b); q.lineTo(KX + d * R1, KY - b * 1.1); q.lineTo(KX + d * R1, KY + b * 1.1); q.lineTo(KX + d * R1 * 0.28, KY + b); q.closePath(); }, "#fffbd0", INK, 7); c.beginPath(); c.moveTo(KX + d * R1 * 0.86, KY); c.lineTo(KX + d * R1 * 0.5, KY - 20); c.lineTo(KX + d * R1 * 0.5, KY + 20); c.fillStyle = "#e8781a"; c.fill();
    }
    knopf(c, W - 224, 122, 36, 0, 7); knopf(c, W - 164, 206, 36, 0, 7);
    c.beginPath(); for (let i = 0; i < 4; i++) { const x = 122 + i * 30; c.moveTo(x, 262); c.lineTo(x + 24, 218); } strich(c, 11, "#4a1230");
    // ---- Lampenkegel: warm, mit klarer Kante, nur auf der rechten Gehäuseseite
    if (Math.max(du, auf) < 0.95) { c.save(); c.globalAlpha = 1 - Math.max(du, auf); seite(c, 1, () => inside(c, backe(x0 - 20), () => { const p = q => { q.moveTo(186, 28); q.lineTo(350, 260); q.lineTo(330, 340); q.lineTo(60, 340); q.lineTo(142, 46); q.closePath(); }; c.globalCompositeOperation = "screen"; c.beginPath(); p(c); c.fillStyle = lin(c, -40, 330, [[0, "rgba(255,226,140,.75)"], [0.5, "rgba(255,190,90,.5)"], [1, "rgba(255,170,80,.28)"]]); c.fill(); })); c.restore(); }
    // ---- grünes Licht vom Schirm auf das Gehäuse
    c.save(); c.globalCompositeOperation = "screen"; for (const d of [-1, 1]) seite(c, d, () => inside(c, backe(x0 - 20), () => { c.fillStyle = linX(c, SX - 60, SX, [[0, "rgba(120,200,60,0)"], [1, "rgba(150,220,80,.42)"]]); c.fillRect(SX - 60, OBEN - 20, 60, FT - OBEN + 8); })); c.restore();
    // ---- Decke als Bogen ringsum
    for (const d of [-1, 1]) seite(c, d, () => deckenbogen(c, x0, d));
    // ---- Daumen, vom Schirm grün angestrahlt
    at(c, mix(mix(70, KX - R1 * 0.8, li), KX + R1 * 0.72, re), mix(mix(190, KY + 58, li), KY + 62, re), Math.PI - 0.95, 0.8, () => { c.save(); c.scale(1, -1); daumen(c, "#e2a071", false, 1); c.restore(); });
    at(c, W - 146, 244, 0.42, 0.72, () => daumen(c, "#e2a071", true, 0.6));
    if (li > 0.4) { c.beginPath(); for (const a of [-2.3, -1.85, -1.4]) { const q = 1 + 0.08 * Math.sin(t * 9), X = KX - 58, Y = KY + 14; c.moveTo(X + Math.cos(a) * 78 * q, Y + Math.sin(a) * 78 * q); c.lineTo(X + Math.cos(a) * 108 * q, Y + Math.sin(a) * 108 * q); } strich(c, 17, INK); strich(c, 8, GELB); }
    tuerspalt(c, 82, -176, Math.max(du, auf), t, auf);
    // ---- Teddy hält die Lampe
    at(c, W - 74, -150, 0.04, 0.56, () => teddy(c, t)); at(c, W - 164, 36, 2.3, 0.6, () => taschenlampe(c, 1, du < 0.5 && auf < 0.5)); if (du < 0.5 && auf < 0.5) glow(c, W - 166, 40, 60, "255,244,180", 0.8);
    c.beginPath(); c.moveTo(W - 22, -62); c.quadraticCurveTo(W - 34, -20, W - 88, -36); strich(c, 40, INK); strich(c, 28, "#c98146"); shape(c, ell(W - 100, -36, 22, 20), "#d9925a", INK, 6);
    if (du > 0) { c.save(); c.globalAlpha = du * 0.72; c.fillStyle = "#0b0f38"; c.beginPath(); c.rect(x0 - 40, -340, x1 - x0 + 80, 1200); c.roundRect(SX + 20, OBEN, W - 2 * SX - 40, FT - OBEN - 4, 30); c.arc(82, -176, 60, 0, TAU); c.fill("evenodd"); c.restore(); for (const s2 of [-1, 1]) { c.fillStyle = `rgba(255,255,255,${du})`; c.beginPath(); c.arc(W - 63 + s2 * 26, -161, 9, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(W - 65 + s2 * 26, -161, 4.5, 0, TAU); c.fill(); } }
  },
};
/** bisher gerutschter Weg in Sekunden voller Schräge; nach 8 s wieder bei 0 */
const weg = t => { const q = Math.min(8, takt(t)); let w = 0; for (let k = 0; k < 40; k++) w += kippung(0.6 + (k + 0.5) / 40 * q) * q / 40; return w; };
const kruemel = (c, x, y, g, a) => at(c, x, y, a, 1, () => shape(c, q => { q.moveTo(-g, -g * 0.4); q.lineTo(-g * 0.1, -g); q.lineTo(g, -g * 0.2); q.lineTo(g * 0.5, g * 0.8); q.lineTo(-g * 0.7, g * 0.6); q.closePath(); }, "#dca052", INK, 4));
function hintenA(c, s) {
  const t = s.t, k = kippung(t), h = Math.abs(k), d = Math.sign(k) || 1;
  for (const p of s.p) { p.slide = h > 0.25 ? 0.2 : 0; p.slideDir = -d; }   // beide Köpfe kippen deutlich in Rutschrichtung
  // zwei blasse Pfeilgruppen, flach auf den Rasen gemalt, neigen mit
  if (h > 0.1) {
    const pf = pix("winkel", 11, 13, p => { for (let j = 0; j < 11; j++) p(1 + Math.abs(5 - j), j + 1, 4, 1, "#f3e06a"); });
    c.save(); c.translate(M, 560); c.transform(1, 0, k * RSCHER, 1, 0, 0); c.rotate(k * RKIPP); c.translate(-M, -560);
    for (const X of [-215, 320]) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + (2 - i) / 3) % 1, x = M + X + (d < 0 ? 1 : -1) * (i - 1) * 92 + d * ((t * 0.9) % 1) * 24; at(c, x, 470, 0, 1, () => { c.globalAlpha = h * (0.36 + 0.2 * Math.sin(u * Math.PI)); c.transform(-d, 0, 0, 0.46, 0, 0); klotz(c, pf, -55, -65, 10); }); }
    c.restore();
  }
  // Kekskrümel rutschen mit
  const w = weg(t); [[-560, 672, 11], [-20, 690, 12], [230, 664, 9], [330, 690, 12], [690, 676, 13]].forEach(([x, y, g], i) => { const X = M + x + w * (90 + i * 12); if (h > 0.3) { c.fillStyle = "rgba(235,255,170,.7)"; for (const j of [0, 1]) c.fillRect(X - d * (24 + j * 26) - 9, y - 4 + j * 2, 18 - j * 6, 7 - j * 2); } kruemel(c, X, y, g, w * 3 + i); });
  { const X = M - 60 + w * 150; if (h > 0.3) { c.fillStyle = "rgba(235,255,170,.75)"; for (const [a, y, b] of [[52, 664, 50], [56, 682, 34], [50, 700, 46]]) c.fillRect(X - d * a - (d > 0 ? b : 0), y, b, 8); } K.schatten(c, X, 40, 0.3, 712); at(c, X, 678, w * 1.2, 0.5, () => keks(c)); }
}
function vornA(c, s) {
  const t = s.t, k = kippung(t), du = dunkel(t), d = Math.sign(k);
  if (Math.abs(k) > 0.3) for (const p of s.p) for (let i = 0; i < 6; i++) { // Bremsstaub in Klötzen
    const u = (t * 1.6 + i / 6) % 1, g = 24 - u * 13, x = p.x + d * (82 + u * 62), y = G + 8 - Math.sin(u * 2.2) * 40 * (0.4 + (i % 3) * 0.4); c.globalAlpha = 1 - u * 0.5; c.fillStyle = P[3]; c.fillRect(x - g / 2 - 4, y - g / 2 - 4, g + 8, g + 8); c.fillStyle = i % 2 ? "#fbffe2" : P[1]; c.fillRect(x - g / 2, y - g / 2, g, g);
  }
  c.globalAlpha = 1;
  if (du > 0) { // Licht aus: nur Schirm, Ball und Augen leuchten
    c.save(); c.globalAlpha = du * 0.72; c.fillStyle = "#0b0f38"; c.fillRect(-900, FT, W + 1800, 600); c.globalAlpha = du; glow(c, s.b.x, s.b.y, 120, "230,245,255", 0.8); maleBall(c, s.b.x, s.b.y, s.b.r || 30, s.b.a);
    for (const p of s.p) for (const e of [-1, 1]) { const x = p.x + e * 20 + p.dir * 6; c.fillStyle = "#fff"; c.beginPath(); c.arc(x, p.y - 8, 14, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x - 5, p.y - 11, 6, 0, TAU); c.fill(); } c.restore();
  }
}

// ---------- Knopfauge Knut ----------
function muetze(c, X, Y, r, lw, o, teil) { // teil 0: weißer Rand, 1: Mütze
  const m = o.mood || (o.effort ? "angry" : ""), w = Math.sin((o.t || 0) * 3) * 0.04, [tx, ty] = m === "happy" ? [-1.36, -1.9 + w * 2] : m === "sad" ? [-1.3, -0.12] : m === "angry" ? [-1.0, -2.02 + w] : [-1.48, -1.0 + w];
  const cx = m === "sad" ? -1.36 : m === "angry" ? -0.62 : m === "happy" ? -0.95 : -1.3, cy = m === "sad" ? -1.25 : m === "angry" ? -1.7 : m === "happy" ? -1.45 : -1.62;
  const p = () => { c.beginPath(); c.moveTo(X(0.82), Y(-0.98)); c.bezierCurveTo(X(0.72), Y(-1.5), X(0.12), Y(-1.86), X(-0.42), Y(-1.7)); c.quadraticCurveTo(X(cx), Y(cy), X(tx), Y(ty)); c.quadraticCurveTo(X(mix(cx, -0.6, 0.45)), Y(mix(cy, -1.0, 0.45)), X(-0.82), Y(-0.98)); c.closePath(); };
  const bom = () => { c.beginPath(); c.arc(X(tx), Y(ty), r * 0.21, 0, TAU); }, bund = () => { c.beginPath(); c.roundRect(X(0) - r * 0.96, Y(-1.16), r * 1.92, r * 0.3, r * 0.14); };
  if (!teil) { for (const f of [p, bom, bund]) { f(); strich(c, lw * 2.8, "#fff"); } return; }
  p(); c.fillStyle = NACHT; c.fill(); c.save(); c.clip(); c.beginPath(); c.moveTo(X(0.4), Y(-1.62)); c.quadraticCurveTo(X(-0.2), Y(-1.86), X(-0.7), Y(-1.6)); strich(c, r * 0.17, NACHTH); c.beginPath(); c.moveTo(X(-0.55), Y(-0.98)); c.quadraticCurveTo(X(-0.5), Y(-1.3), X(-0.25), Y(-1.5)); strich(c, r * 0.07, NACHTD);
  for (const [a, b, q] of [[0.36, -1.3, 0.15], [-0.2, -1.52, 0.1], [-0.1, -1.24, 0.08], [mix(-0.42, tx, 0.42), mix(-1.7, ty, 0.42) + 0.12, 0.09]]) sternchen(c, X(a), Y(b), q * r); c.restore(); p(); K.stroke(c, lw);
  bom(); c.fillStyle = CREME; c.fill(); K.stroke(c, lw); c.beginPath(); c.arc(X(tx) - r * 0.06, Y(ty) - r * 0.07, r * 0.07, 0, TAU); c.fillStyle = "#fff"; c.fill();
  bund(); c.fillStyle = CREME; c.fill(); c.save(); c.clip(); c.beginPath(); for (let i = -4; i < 5; i++) { c.moveTo(X(i * 0.2), Y(-1.12)); c.lineTo(X(i * 0.2), Y(-0.9)); } strich(c, lw * 0.6, CREMED); c.restore(); bund(); K.stroke(c, lw);
}
const kasten = (c, x, y, r, rund = 0) => { const b = r * (0.99 + rund * 0.2), h = r * (0.98 + rund * 0.04); c.beginPath(); c.roundRect(x - b, y - h, b * 2, h * 2, [mix(r * 0.2, r * 0.9, rund), mix(r * 0.2, r * 0.9, rund), mix(r * 0.42, r, rund), mix(r * 0.42, r, rund)]); };
const knut = {
  back(c, ch, x, y, r, dir, lw, o) { kasten(c, x, y, r, o.rund); strich(c, lw * 2.8, "#fff"); muetze(c, v => x + dir * v * r, v => y + v * r, r, lw, o, 0); },
  face: { eye: "shades", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    const X = v => x + dir * v * r, Y = v => y + v * r, m = o.mood || (o.effort ? "angry" : ""), t = o.t || 0;
    kasten(c, x, y, r, o.rund); c.fillStyle = lin(c, y - r, y + r, [[0, ROTH], [0.25, ROT], [0.75, ROT], [1, ROTD]]); c.fill(); c.save(); c.clip(); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x - r * 0.9, y - r, r * 0.09, r * 1.7); c.fillStyle = "rgba(124,21,33,.4)"; c.fillRect(x + r * 0.84, y - r, r * 0.2, r * 2); c.restore(); kasten(c, x, y, r, o.rund); K.stroke(c, lw);
    c.beginPath(); c.roundRect(x - r * 0.82, y - r * 0.8, r * 1.64, r * 1.2, r * 0.13); c.fillStyle = RAND; c.fill();
    // Schirm: 21 mal 14 Klötze
    const n = 21, q = r * 1.44 / n, x0 = x - r * 0.72, y0 = y - r * 0.68, z = 14, matt = m === "sad", hell = matt ? "#dbe6c2" : "#c3e86a", dk = matt ? "#3d6a58" : P[3];
    c.save(); c.beginPath(); c.rect(x0, y0, q * n, q * z); c.clip(); c.fillStyle = hell; c.fillRect(x0, y0, q * n, q * z); c.fillStyle = matt ? "#e8f0d6" : P[0]; c.fillRect(x0, y0, q * n, q * 2); c.fillRect(x0, y0, q * 2, q * z);
    const streif = matt ? Math.floor(t * 4) % 18 : -9, px = (i, j, b, h, f) => { c.fillStyle = f; for (let a = 0; a < h; a++) { const v = matt && j + a >= streif && j + a < streif + 3 ? 2 : 0, u = dir > 0 ? i : n - i - b; c.fillRect(x0 + (u + v) * q - 0.2, y0 + (j + a) * q - 0.2, b * q + 0.4, q + 0.4); } };
    const look = o.look ?? 0, gx = Math.round(Math.cos(look) * dir * 0.8), gy = Math.round(Math.sin(look) * 0.9);
    if (m === "happy") {
      for (const e of [5, 14]) { px(e - 1, 5, 1, 2, dk); px(e, 4, 1, 2, dk); px(e + 1, 3, 2, 2, dk); px(e + 3, 4, 1, 2, dk); px(e + 4, 5, 1, 2, dk); }
      px(7, 8, 9, 2, dk); px(8, 10, 7, 1, dk); px(9, 11, 5, 1, dk); px(9, 10, 5, 1, ROT);
    } else if (o.blink) { for (const e of [4, 13]) px(e, 5, 5, 1, dk); px(9, 10, 5, 1, dk); }
    else if (m === "angry") {
      for (const [e, s] of [[4, 1], [13, -1]]) { for (let i = 0; i < 6; i++) px(s > 0 ? e - 1 + i : e + 5 - i, 1 + Math.floor(i / 1.5), 1, 2, dk); px(e + (s > 0 ? 1 : 0), 5, 4, 3, dk); px(e + 1 + (s > 0 ? 1 : 0) + gx, 5, 1, 1, "#fbffe2"); }
      px(6, 9, 11, 4, dk); for (let i = 0; i < 5; i++) { px(7 + i * 2, 10, 1, 1, "#fbffe2"); px(7 + i * 2, 11, 1, 1, i % 2 ? dk : "#fbffe2"); }
    } else if (m === "puste") {
      for (const [e, s] of [[3, 1], [13, -1]]) for (const [i, j] of [[0, 2], [1, 3], [2, 4], [3, 5], [2, 6], [1, 7], [0, 8]]) px(s > 0 ? e + i : e + 4 - i, j - 1, 2, 1, dk);
      if (!o.schnute) { px(8, 8, 5, 5, dk); px(9, 9, 3, 3, ROTDD); px(9, 9, 1, 1, "#fbffe2"); }
    } else if (m === "sad") {
      for (const [e, s] of [[4, 1], [13, -1]]) { px(e + (s > 0 ? 3 : 0), 3, 2, 1, dk); px(e + (s > 0 ? 0 : 3), 4, 2, 1, dk); px(e + 1, 6, 3, 3, dk); px(e + 1, 6, 1, 1, "#fbffe2"); }
      px(9, 10, 5, 1, dk); px(8, 11, 1, 1, dk); px(14, 11, 1, 1, dk);
    } else {
      for (const e of [4, 13]) { px(e, 3, 4, 5, dk); px(e + 1 + gx, 4 + gy, 2, 2, "#fbffe2"); }
      px(7, 9, 1, 1, dk); px(8, 10, 1, 1, dk); px(9, 11, 5, 1, dk); px(14, 10, 1, 1, dk); px(15, 9, 1, 1, dk);
    }
    c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.moveTo(x0 + q * 13, y0); c.lineTo(x0 + q * 17, y0); c.lineTo(x0 + q * 10, y0 + q * z); c.lineTo(x0 + q * 6, y0 + q * z); c.fill(); c.restore();
    c.beginPath(); c.rect(x0, y0, q * n, q * z); strich(c, lw * 0.5, INK);
    if (m === "happy") for (const [i, u, k] of [[0, -0.52, 0.2], [1, 0.62, 0.26]]) { const h = Math.abs(Math.sin(t * 5 + i * 1.4)) * 0.22, l = sprite("herz", HERZ), g = k * r / 5; at(c, X(u) - 3.5 * g, Y((i ? -0.62 : -0.5) - h), 0, 1, () => { c.fillStyle = INK; for (const [a, b, w, e] of [[0, 0, 7, 3], [1, -1, 2, 6], [4, -1, 2, 6], [2, 2, 3, 4], [-1, 1, 9, 1]]) c.fillRect(a * g - g * 0.5, b * g - g * 0.1, w * g + g, e * g + g * 0.6); klotz(c, l, 0, 0, g); }); }
    if (matt) { const g = r * 0.056; at(c, X(0) - g * 5, Y(-0.68), 0, 1, () => klotz(c, sprite("batk", ["nnnnnnnnnn.", "nRcccccccnn", "nRcccccccnn", "nRcccccccnn", "nnnnnnnnnn."]), 0, 0, g)); }
    // Nase und Wangen
    const tief = m === "angry" ? 1 : 0; for (const s of [-1, 1]) { const ru = o.rund || 0, bx = x + s * r * mix(0.6, 0.88, ru), by = Y(mix(0.66, 0.44, ru)), br = r * mix(0.17, 0.42, ru); c.beginPath(); c.arc(bx, by + r * 0.05, br, 0, TAU); c.fillStyle = tief ? ROTDD : ru > 0.4 ? "#e07f6c" : CREMED; c.fill(); K.stroke(c, lw * 0.8); c.beginPath(); c.arc(bx, by + (tief ? r * 0.05 : 0), tief ? br * 0.8 : br, 0, TAU); c.fillStyle = ru > 0.4 ? "#ffb59c" : tief ? CREMED : CREME; c.fill(); K.stroke(c, lw * (tief ? 0.5 : 0.8)); if (!tief) { c.beginPath(); c.arc(bx - br * 0.3, by - br * 0.35, br * 0.25, 0, TAU); c.fillStyle = "#fff"; c.fill(); } }
    const a = r * 0.2, b = r * 0.075, nx = X(0.05), ny = Y(0.62); c.beginPath(); for (const [u, v] of [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]]) c.lineTo(nx + u, ny + v); c.closePath(); strich(c, lw * 1.7, INK); c.fillStyle = GELB; c.fill(); c.fillStyle = "#fff3b0"; c.fillRect(nx - b, ny - a, b * 2, b * 0.6);
    muetze(c, X, Y, r, lw, o, 1);
  },
};

/** Super „Um die Ecke“: Flugspur in Klötzen und ein Fenster am Bildrand; re = rechte Seite mit großem Pfeil */
function ecke(c, t, re) {
  const y = 250, kl = (x, z, g, f) => { c.fillStyle = P[3]; c.fillRect(x - g / 2 - 5, z - g / 2 - 5, g + 10, g + 10); c.fillStyle = f; c.fillRect(x - g / 2, z - g / 2, g, g); };
  c.save(); if (re) { c.translate(W, 0); c.scale(-1, 1); } glow(c, 0, y, 260, "190,255,90", 0.75);
  for (let i = -5; i < 6; i++) { const b = 14 * (5 - Math.abs(i)) * 0.6 + 14; c.fillStyle = P[3]; c.fillRect(-20, y + i * 18 - 9, b + 32, 18.5); c.fillStyle = i % 2 ? P[1] : P[0]; c.fillRect(-20, y + i * 18 - 9, b + 22, 18.5); } c.restore();
  if (re) { const pf = pix("pfeilS", 14, 13, p => [[6, 2], [5, 3], [4, 4], [3, 5], [2, 12], [1, 13], [0, 14], [1, 13], [2, 12], [3, 5], [4, 4], [5, 3], [6, 2]].forEach(([x, b], j) => { p(x, j, b, 1, 3); if (b > 2) p(x + 1, j, b - 2, 1, j > 0 && j < 12 ? (j < 6 ? "#ffe27a" : GELB) : 3); })); klotz(c, pf, W - 330 + Math.sin(t * 6) * 10, y - 78, 12); return; }
  for (let i = 0; i < 10; i++) { const u = i / 10, x = mix(110, M - 500, u), z = mix(y, G - 40, u * u); kl(x, z, 30 - i * 1.6, [P[0], P[1], P[2]][i % 3]); }
}

// ---------- Klötzchenpantoffel ----------
const PANT = [
  ".......rrrr....",
  ".....ccRRRRRr..",
  "....cCcRrRRrRRr",
  "cddddcCRRRRRRRR",
  "ccddddcRRrRRrRR",
  "cCcCcCcDRRRRRRD",
  "RRRRRRRDDDDDDDD",
  "cCcCcCcCcCcCcCc",
];
const Q = 0.2, laeufe = c => { c.beginPath(); PANT.forEach((z, j) => { const a = z.search(/[^.]/), b = z.replace(/\.+$/, "").length; c.rect(-1.1 + a * Q, -0.75 + j * Q, (b - a) * Q, Q); }); };
const bommel = c => { c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.moveTo(0.92 + Math.cos(a) * 0.27 + 0.14, -0.74 + Math.sin(a) * 0.27); c.arc(0.92 + Math.cos(a) * 0.27, -0.74 + Math.sin(a) * 0.27, 0.14, 0, TAU); } c.moveTo(1.2, -0.74); c.arc(0.92, -0.74, 0.28, 0, TAU); };
const schuh = {
  outline: s => [() => laeufe(s.c), () => bommel(s.c)],
  draw(s, t, lw) {
    const c = s.c; c.lineJoin = "miter";
    // grüner Pixelabdruck, bleibt hinter der Ferse kurz stehen
    const u = (t * 1.5) % 1; c.save(); c.globalAlpha *= 1 - u * 0.7; for (const [i, j, b] of [[0, 0, 2], [2.5, 0, 1], [0.5, -1, 1.5]]) { c.fillStyle = P[3]; c.fillRect(-2.0 + i * Q - 0.05, 0.62 + j * Q - 0.05, b * Q + 0.1, Q + 0.1); c.fillStyle = P[1]; c.fillRect(-2.0 + i * Q, 0.62 + j * Q, b * Q, Q); } c.restore();
    laeufe(c); strich(c, lw * 2, INK); PANT.forEach((z, j) => [...z].forEach((f, i) => { if (f === ".") return; c.fillStyle = F[f]; c.fillRect(-1.1 + i * Q - 0.012, -0.75 + j * Q - 0.012, Q + 0.024, Q + 0.024); }));
    c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(1.2, -0.12, Q * 2, Q * 0.5); c.fillStyle = INK; c.fillRect(-1.1, 0.61, 3, lw * 0.5);
    c.lineJoin = "round"; const p = () => bommel(c); p(); strich(c, lw * 2, INK); c.fillStyle = "#2a3a9e"; c.fill(); c.fillStyle = "#4a5cd0"; c.beginPath(); c.arc(0.82, -0.84, 0.2, 0, TAU); c.fill(); c.beginPath(); for (const [x, y, a] of [[0.72, -0.68, 0.4], [0.94, -0.62, 0], [1.1, -0.78, -0.6], [0.9, -0.84, 0.2]]) { c.moveTo(x - 0.06, y); c.quadraticCurveTo(x, y + 0.08, x + 0.07, y - a * 0.05); } strich(c, 0.05, NACHTD);
  },
};

// ---------- Pixelball ----------
const BN = 19;
/** Ball in n Klötzen Breite, Drehstufe 0..7; das Licht bleibt oben links */
function pixball(stufe, n = BN, geist = false) {
  return pix(`ball${stufe}-${n}-${geist}`, n, n, p => {
    const a = -stufe * TAU / 8 * 0.9, R = 1.22;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n * 2 - 1) * R, y = ((j + 0.5) / n * 2 - 1) * R, d = Math.hypot(x, y); if (d > R) continue;
      if (geist) { p(i, j, 1, 1, "#f4ffd0"); continue; }
      if (d > 1.09) { p(i, j, 1, 1, "#ffffff"); continue; } if (d > 0.93) { p(i, j, 1, 1, "n"); continue; }
      const u = x * Math.cos(a) - y * Math.sin(a), v = x * Math.sin(a) + y * Math.cos(a), sch = x + y > 0.62;
      const dunkel = (Math.abs(u) < 0.3 && Math.abs(v) < 0.3) || [[0, 0.84], [0.84, 0], [0, -0.84], [-0.84, 0]].some(([e, f]) => Math.abs(u - e) < 0.23 && Math.abs(v - f) < 0.23), naht = Math.min(Math.abs(u), Math.abs(v)) < 0.06;
      p(i, j, 1, 1, dunkel ? (x + y < -0.5 ? "#3f52bd" : "#26348c") : naht ? "#aebce6" : sch && d > 0.6 ? "#c6d2f0" : sch ? "#e3eafb" : "#ffffff");
    }
    if (!geist) { const g = Math.max(1, Math.round(n / 9)), o = Math.round(n * 0.27); p(o, o, g, g, "#ffffff"); p(o + g, o - g, g, g, "#ffffff"); p(o - 1, o + g, 1, 1, "#ffffff"); }
  });
}
const maleBall = (c, x, y, r, a = 0) => klotz(c, pixball((Math.round(a / (TAU / 8)) % 8 + 8) % 8), x - r * 1.22, y - r * 1.22, r * 2.44 / BN);
const ball = {
  under(c, r, s) { // blasse Quadrate, die kleiner werden
    const v = Math.hypot(s.vx, s.vy); if (v < 60) return; const k = Math.min(1, v / 380), ux = -s.vx / v, uy = -s.vy / v;
    c.save(); for (const [d, g, a] of [[1.9, 1.0, 0.75], [3.0, 0.74, 0.6], [3.9, 0.5, 0.48], [4.6, 0.3, 0.36]]) { const q = r * g, w = Math.round(r / 6); c.globalAlpha = a * k; c.fillStyle = "#f4ffd0"; const X = ux * d * r * k, Y = uy * d * r * k; c.fillRect(X - q / 2, Y - q / 2, q, q); if (g > 0.6) { c.fillRect(X - q / 2 - w, Y - q / 2 + w, w, q - 2 * w); c.fillRect(X + q / 2, Y - q / 2 + w, w, q - 2 * w); } } c.restore();
  },
  draw(c, r) { c.fillStyle = "#fff"; c.fillRect(-r, -r, 2 * r, 2 * r); },
  over(c, r, s) { maleBall(c, 0, 0, r, s.a); },
};

// ---------- Rahmen ----------
function rahmen(c, f, x, y, r, t, lw, layer) {
  const b = r * 1.75, h = r * 1.46, p = q => q.roundRect(x - b, y - r * 1.4, b * 2, r * 1.4 + h, [r * 0.42, r * 0.42, r * 0.42, r * 0.8]);
  if (layer === "back") {
    shape(c, q => q.roundRect(x - b, y - r * 1.3, b * 2, r * 1.4 + h, [r * 0.42, r * 0.42, r * 0.42, r * 0.8]), ROTDD, INK, lw * 1.6);
    shape(c, p, lin(c, y - r * 1.2, y + h, [[0, ROTH], [0.2, ROT], [0.75, ROT], [1, ROTD]]), INK, lw * 1.4); c.beginPath(); c.moveTo(x - b * 0.7, y - r * 1.28); c.lineTo(x + b * 0.2, y - r * 1.28); strich(c, lw, "rgba(255,255,255,.6)");
    c.beginPath(); c.arc(x, y, r * 1.3, 0, TAU); c.fillStyle = RAND; c.fill(); strich(c, lw, INK); c.beginPath(); c.arc(x, y, r * 1.08, 0, TAU); c.fillStyle = P[0]; c.fill(); inside(c, ell(x, y, r * 1.08), () => { const g = r / 7; for (let i = -8; i < 8; i++) { const e = 2 + Math.round(1.6 * Math.sin(i * 0.8)); c.fillStyle = P[1]; c.fillRect(x + i * g, y + r * 0.62 - e * g, g + 0.5, r); } });
    const n = 34; for (let i = 0; i < n; i++) { const a = i / n * TAU, g = r * 0.15, X = x + Math.cos(a) * r * 1.19, Y = y + Math.sin(a) * r * 1.19; c.fillStyle = P[3]; c.fillRect(X - g * 0.66, Y - g * 0.66, g * 1.32, g * 1.32); } for (let i = 0; i < n; i++) { const a = i / n * TAU, g = r * 0.15; c.fillStyle = i % 2 ? P[1] : P[2]; c.fillRect(x + Math.cos(a) * r * 1.19 - g / 2, y + Math.sin(a) * r * 1.19 - g / 2, g, g); }
    return;
  }
  kreuz(c, x - r * 1.51, y - r * 0.1, r * 0.17, 0, lw * 0.8); knopf(c, x + r * 1.55, y - r * 0.02, r * 0.14, 0, lw * 0.8); knopf(c, x + r * 1.46, y + r * 0.4, r * 0.14, 0, lw * 0.8);
  c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(x + r * (1.0 + i * 0.15), y + r * 1.3); c.lineTo(x + r * (1.1 + i * 0.15), y + r * 1.1); } strich(c, lw * 1.3, ROTDD);
  c.save(); c.translate(r * 0.06, -r * 0.2);
  // Deckenzipfel über der rechten oberen Ecke
  decke(c, q => { q.moveTo(x + r * 0.62, y - r * 1.36); q.quadraticCurveTo(x + r * 0.86, y - r * 0.86, x + r * 1.18, y - r * 0.9); q.quadraticCurveTo(x + r * 1.34, y - r * 0.44, x + r * 1.55, y - r * 0.24); q.quadraticCurveTo(x + r * 1.9, y - r * 0.8, x + r * 1.8, y - r * 1.36); q.quadraticCurveTo(x + r * 1.2, y - r * 1.52, x + r * 0.62, y - r * 1.36); q.closePath(); }, [[x + r * 1.0, y - r * 1.5, x + r, y - r * 1.2, x + r * 1.16, y - r * 0.92, r * 0.09], [x + r * 1.62, y - r * 1.5, x + r * 1.56, y - r, x + r * 1.62, y - r * 0.3, r * 0.1]], [[x + r * 0.92, y - r * 1.2, r * 0.13, 0.2], [x + r * 1.46, y - r * 1.12, r * 0.18, -0.2], [x + r * 1.55, y - r * 0.72, r * 0.11, 0.3]], lw);
  c.restore();
  const a = t * 1.1 + 0.95, hu = Math.abs(Math.sin(t * 6)) * r * 0.16; maleBall(c, x + Math.cos(a) * (r * 1.34 + hu), y + Math.sin(a) * (r * 1.34 + hu), r * 0.17, a * 3);
}

// ---------- Toranimation: einmal pusten ----------
let SZ = null;
const STB = ["#6f6883", "#a7a0b8", "#cfcadb", "#efecf5"];
/** Flausch: Kugel aus Haarspitzen */
function flausch(c, x, y, r, t, o = {}) {
  const { n = 22, f = STB[1], h = STB[2], lw = 5, sy = 1, weiss = 0 } = o, p = k => q => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, w = 0.12 * Math.sin(i * 2.4 + t * 5), l = r * k * (1.13 + 0.1 * Math.sin(i * 3.7)); if (!i) q.moveTo(x + Math.cos(a) * r * k * 0.92, y + Math.sin(a) * r * k * 0.92 * sy); else q.quadraticCurveTo(x + Math.cos(a - TAU / n * 0.35 + w) * l * 1.08, y + Math.sin(a - TAU / n * 0.35 + w) * l * 1.08 * sy, x + Math.cos(a) * r * k * 0.92, y + Math.sin(a) * r * k * 0.92 * sy); } q.closePath(); };
  if (weiss) { c.beginPath(); p(1)(c); strich(c, weiss, "#fff"); } shape(c, p(1), f, INK, lw * 2); inside(c, p(1), () => { c.fillStyle = f; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); at(c, -r * 0.12, -r * 0.16, 0, 1, () => { c.beginPath(); p(0.78)(c); c.fillStyle = h; c.fill(); }); c.beginPath(); for (let i = 0; i < 12; i++) { const [u, v] = streu(i + 2), X = x + (u - 0.5) * r * 1.5, Y = y + (v - 0.5) * r * 1.5 * sy; c.moveTo(X, Y); c.quadraticCurveTo(X + r * 0.1, Y - r * 0.12, X + r * 0.2, Y + r * 0.02); } strich(c, r * 0.045, STB[0]); });
}
/** kleine Wollmaus: Fuß bei 0,0 */
function wollmaus(c, r, t, schlaeft = true) {
  c.beginPath(); c.moveTo(r * 0.8, -r * 0.3); c.bezierCurveTo(r * 1.6, -r * 0.1, r * 1.4, -r * 1.1, r * 1.9 + Math.sin(t * 5) * r * 0.1, -r * 0.9); strich(c, r * 0.3, INK); strich(c, r * 0.13, "#ffb0b8");
  for (const s of [-1, 1]) { shape(c, ell(s * r * 0.55, -r * 1.55, r * 0.42), STB[1], INK, r * 0.14); shape(c, ell(s * r * 0.55, -r * 1.52, r * 0.22), "#ffb0b8", null); }
  flausch(c, 0, -r * 0.8, r * 0.95, t, { n: 16, f: STB[2], h: STB[3], lw: r * 0.09, sy: 0.88 });
  c.beginPath(); for (const s of [-1, 1]) { if (schlaeft) c.arc(s * r * 0.38, -r * 0.92, r * 0.17, 0.2, Math.PI - 0.2); else { c.moveTo(s * r * 0.38 + r * 0.1, -r * 0.92); c.arc(s * r * 0.38, -r * 0.92, r * 0.1, 0, TAU); } if (schlaeft && s < 0) c.moveTo(r * 0.38 + r * 0.17, -r * 0.89); } strich(c, r * 0.12, INK);
  shape(c, ell(0, -r * 0.7, r * 0.13, r * 0.1), "#ff8c98", INK, r * 0.06);
}
function staubwolke(c, l) { const alle = (k, dx, dy, f) => { c.fillStyle = f; for (const [x, y, r] of l) { c.beginPath(); c.arc(x + dx * r, y + dy * r, Math.max(0, r * k), 0, TAU); c.fill(); } }; c.fillStyle = INK; for (const [x, y, r] of l) { c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.fill(); } alle(1, 0, 0, STB[1]); alle(0.82, -0.05, -0.15, STB[2]); alle(0.5, -0.16, -0.36, STB[3]); }
function socke(c) { const p = q => { q.moveTo(-26, -70); q.lineTo(26, -70); q.lineTo(26, 0); q.quadraticCurveTo(30, 16, 60, 22); q.quadraticCurveTo(84, 32, 70, 54); q.quadraticCurveTo(40, 66, -4, 54); q.quadraticCurveTo(-28, 44, -26, 10); q.closePath(); }; shape(c, p, CREME, INK, 10); inside(c, p, () => { c.fillStyle = CREME; c.fillRect(-40, -80, 140, 150); c.fillStyle = ROT; for (const y of [-46, -20, 6]) c.fillRect(-40, y, 72, 13); c.fillStyle = NACHTH; c.beginPath(); c.arc(74, 40, 26, 0, TAU); c.fill(); c.beginPath(); c.arc(-20, 46, 22, 0, TAU); c.fill(); }); shape(c, box(-32, -82, 64, 20, 8), CREME, INK, 5); }
function gummibaer(c) { // weicher Bär aus Fruchtgelee
  const f = "#ff5a48", p = q => { for (const [x, y, a, b, w] of [[-20, -50, 11, 11, 0], [20, -50, 11, 11, 0], [0, -34, 27, 24, 0], [0, 8, 30, 32, 0], [-28, -2, 11, 16, 0.6], [28, -2, 11, 16, -0.6], [-19, 38, 15, 14, 0], [19, 38, 15, 14, 0]]) { q.moveTo(x + a * Math.cos(w), y + a * Math.sin(w)); q.ellipse(x, y, a, b, w, 0, TAU); } };
  c.beginPath(); p(c); strich(c, 11, INK); c.fillStyle = f; c.fill(); inside(c, p, () => { c.fillStyle = "rgba(150,10,30,.35)"; c.beginPath(); c.ellipse(16, 24, 34, 40, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(-12, -44, 10, 6, -0.5, 0, TAU); c.ellipse(-14, 2, 7, 15, 0.2, 0, TAU); c.fill(); });
  c.fillStyle = "#8c1226"; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 9, -36, 3.6, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, -29, 7, 0.3, 2.8); strich(c, 3.4, "#8c1226");
}
/** Spielkassette, liegt auf der Seite: Öffnung nach rechts. 0,0 = Fuß der rechten Vorderkante; dick 0..1 = aufgeblasen */
function kassette(c, t, dick, augen, klappe) {
  const B = 280, H = 316, T = 74, bu = dick * 26, G1 = "#a9adbf", G2 = "#8286a0", G3 = "#5d607c", G0 = "#cdd0dd";
  const vorn = q => { q.moveTo(-B + 16, 0); q.quadraticCurveTo(-B / 2, bu * 0.4, 0, 0); q.quadraticCurveTo(bu * 0.4, -H / 2, 0, -H); q.quadraticCurveTo(-B / 2, -H - bu, -B + 16, -H); q.quadraticCurveTo(-B, -H, -B, -H + 16); q.quadraticCurveTo(-B - bu, -H / 2, -B, -16); q.quadraticCurveTo(-B, 0, -B + 16, 0); q.closePath(); };
  const seit = q => { q.moveTo(0, 0); q.lineTo(T, -26); q.lineTo(T, -H + 14); q.lineTo(0, -H); q.closePath(); };
  // Klappe am hinteren Ende, oben angeschlagen; darunter linst eine Wollmaus hervor
  if (augen > 0) at(c, -B + 6 - 36 * augen, -158, 0.05, 1, () => { flausch(c, 0, 0, 44, t, { n: 16, lw: 5, f: STB[2], h: STB[3] }); for (const s of [-1, 1]) { shape(c, ell(-14 + s * 13, -6, 12, 14), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(-18 + s * 13, -5, 5.5, 0, TAU); c.fill(); } });
  at(c, -B + 4, -H + 26, klappe, 1, () => { shape(c, box(-20, -8, 24, 262, 9), lin(c, 0, 250, [[0, G0], [0.4, G1], [1, G2]]), INK, 7); shape(c, ell(-6, 4, 9), G3, INK, 5); });
  shape(c, seit, G3, INK, 7); const loch = q => { q.moveTo(14, -34); q.lineTo(T - 12, -52); q.lineTo(T - 12, -H + 44); q.lineTo(14, -H + 36); q.closePath(); }; shape(c, loch, "#171331", INK, 6);
  inside(c, loch, () => { for (let i = 0; i < 9; i++) { c.fillStyle = GELB; c.fillRect(8, -62 - i * 26, 20, 13); c.fillStyle = GELBD; c.fillRect(8, -53 - i * 26, 20, 4); } });
  shape(c, vorn, G1, INK, 8); inside(c, vorn, () => { c.fillStyle = G0; c.fillRect(-B - 40, -H - 40, B + 90, 56 - bu * 0.4); c.fillStyle = G2; c.fillRect(-B - 40, -24, B + 90, 70); c.fillStyle = G2; c.beginPath(); for (let i = 0; i < 5; i++) c.roundRect(-B + 14 + i * 13 - bu * 0.6, -H + 46, 6, H - 92, 3); c.fill(); });
  // Aufkleber mit Pixelball
  const kl = box(-B + 92, -H + 38, 168, H - 76, 14); shape(c, kl, CREME, INK, 6); inside(c, kl, () => { c.fillStyle = P[1]; c.fillRect(-B + 92, -H + 70, 168, H); c.fillStyle = ROT; c.fillRect(-B + 92, -H + 30, 168, 42); for (let i = 0; i < 9; i++) { c.fillStyle = P[2]; const h = 26 + Math.round(2 * Math.sin(i * 1.1)) * 13; c.fillRect(-B + 92 + i * 20, -38 - h, 21, h + 9); } c.fillStyle = CREME; for (let i = 0; i < 5; i++) c.fillRect(-B + 106 + i * 30, -H + 50, 18, 10); });
  shape(c, kl, null, INK, 6); maleBall(c, -B + 176, -H / 2 + 4, 58, t * 2);
}
/** Luftstoß vom Mund (0,0) nach +x, l lang: Kegel mit welligem Rand und Fahrtstrichen; das Ende verschwindet im Modul */
function luftstoss(c, l, t, k) {
  const w = (u, i) => Math.sin(t * 16 + i * 2.6 - u * 9) * 5 * u, L = l * k, H = u => 12 + 42 * Math.pow(u, 0.8), p = q => { q.moveTo(0, -12); for (let i = 1; i <= 10; i++) { const u = i / 10; q.lineTo(L * u, -H(u) + w(u, 0)); } q.quadraticCurveTo(L * 1.14, 0, L, H(1) + w(1, 1)); for (let i = 9; i >= 0; i--) { const u = i / 10; q.lineTo(L * u, H(u) + w(u, 1)); } q.closePath(); };
  shape(c, p, "#ffffff", INK, 13); inside(c, p, () => { c.fillStyle = "#cfe6ff"; c.beginPath(); c.moveTo(0, 4); c.lineTo(L * 1.2, 22); c.lineTo(L * 1.2, 90); c.lineTo(0, 40); c.fill(); });
  c.beginPath(); for (const [y, i] of [[-26, 0], [2, 1], [28, 2]]) { const u = 0.26 + ((t * 2.6 + i * 0.37) % 1) * 0.24; c.moveTo(L * u, y * u * 1.2); c.lineTo(L * (u + 0.26), y * (u + 0.26) * 1.2); } strich(c, 6, "#7fb2ea");
}
/** Sanduhr aus Klötzen: Zeichen dafür, dass das Spiel hängt */
const UHR = ["www1111www", "3333333333", ".3wwwwww3.", ".31111113.", "..311113..", "...3113...", "....33....", "...3ww3...", "..3w1ww3..", ".3ww11ww3.", ".31111113.", "3333333333"].map((z, i) => (i ? z : "3333333333"));
/** gespitzte Lippen am vorderen Kopfrand, Mitte 0,0, r = Kopfradius */
function schnute(c, r) { shape(c, ell(0, 0, r * 0.17, r * 0.2), "#ff9d8c", INK, 6); shape(c, ell(r * 0.05, 0, r * 0.065, r * 0.1), ROTDD, INK, 3); }
/** „TOR!“ in Klötzen, 7 hoch */
const torwort = () => pixU("torwort", 50, 18, p => { [["11111", "..1..", "..1..", "..1..", "..1..", "..1..", "..1.."], [".111.", "1...1", "1...1", "1...1", "1...1", "1...1", ".111."], ["1111.", "1...1", "1...1", "1111.", "1.1..", "1..1.", "1...1"], ["2", "2", "2", "2", "2", ".", "2"]].forEach((z, i) => z.forEach((q, j) => [...q].forEach((f, k) => f !== "." && p(2 + i * 13 + k * 2 + (i === 3 ? 1 : 0), 2 + j * 2, 2, 2, f === "2" ? GELB : j > 4 ? "#d8e0f8" : "#ffffff")))); }, "n");
const torrand = () => pix("torrand", 52, 20, (p, g) => { const l = torwort(); for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2], [0, 0], [2, 2], [0, 2], [2, 0]]) g.drawImage(l, x, y); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, 52, 20); });
/** zwei leicht verrutschte Streifen quer durch alles, was schon gemalt ist, vom Spielfeldrand bis zum Tor (feld-Maß bis); das Modul kommt erst danach und bleibt heil */
function haenger(c, s, bis, v) {
  const cv = c.canvas, w = cv.width, h = cv.height, l = pix("riss", 1, 1, () => {}), m = c.getTransform(); if (l.width !== w || l.height !== h) { l.width = w; l.height = h; } const g = l.getContext("2d"); g.clearRect(0, 0, w, h); g.drawImage(cv, 0, 0);
  const ort = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], xb = clamp(ort(bis, 0)[0], 0, w), re = m.a < 0;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.beginPath(); if (re) c.rect(0, 0, xb, h); else c.rect(xb, 0, w - xb, h); c.clip();
  for (const [a, b, d] of [[-300, -236, 30], [-128, -78, -30]]) { const y0 = Math.round(ort(0, a)[1]), H = Math.round(ort(0, b)[1] - y0), dx = Math.round(d * v * Math.abs(m.a)), z = Math.max(2, Math.round(Math.abs(m.a) * 5)); if (y0 + H < 0) continue; c.drawImage(l, 0, y0, w, H, dx, y0, w, H); c.fillStyle = P[0]; c.fillRect(0, y0 - z / 2, w, z); c.fillStyle = P[3]; c.fillRect(0, y0 + H - z / 2, w, z); }
  c.restore();
}
const XF = (s, x) => (x - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
/** XG Gegner, XK Vorderkante des Moduls an der Öffnung (zum Schützen hin), XP Platz des Schützen beim Pusten, XS wo er herkommt */
const lageTor = s => { const XG = Math.max(790, XF(s, s.pos[1 - s.i])), XK = XG - 378; return { XG, XK, XP: XK - 268, XS: XF(s, s.pos[s.i]) }; };
const tor = {
  name: "Einmal pusten", satz: "Das Spiel hängt, der Schütze pustet, und es kommt sehr viel Staub.", momente: [0.48, 0.74, 1.24], probe: { pos: [330, 1010] },
  szene: {
    dur: K.ENDE, still: 1.24, hoch: 345, react: { opp: ["wollig", 0], me: ["pustet", 0] },
    reaktionen: {
      // der Kopf kommt aus der Szene (größer, mit Backen); Schatten und Ring malt sie auch
      pustet: p => { p.x = -4000; return { sc: 0.001, dy: 6000, feet: true }; },
      wollig: (p, r) => {
        const t = SZ ? SZ.t : 0, guck = smooth((t - 0.45) / 0.15) * (1 - smooth((t - 0.93) / 0.04)), voll = t > 0.95, zum = SZ ? SZ.dir : 1, d = -zum;
        return { mood: "neugierig", dir: d, dx: d * guck * 14, rot: d * guck * 0.2 + (voll ? -d * 0.1 * (1 - smooth((t - 1) / 0.12)) : 0),
          front: voll ? c => {
            // Staubfell bis zur Stirn: Augen, Haare und Ohren schauen heraus
            const x = p.x, y = p.y, k = back((t - 0.95) / 0.12), f = x + d * r * 0.1; c.save(); c.lineJoin = c.lineCap = "round";
            const loch = q => { q.moveTo(f + r * 0.84, y - r * 0.24); q.ellipse(f, y - r * 0.24, r * 0.84, r * 0.52, 0, 0, TAU); }, fell = () => flausch(c, x, y + r * 0.3, r * 1.16 * Math.max(0.6, k), t, { n: 26, lw: 5, weiss: 26 });
            c.save(); c.beginPath(); c.rect(x - 400, y - 400, 800, 800); loch(c); c.clip("evenodd"); fell(); c.restore(); c.beginPath(); loch(c); strich(c, 5, INK);
            const auf = (t * 1.0) % 1 > 0.94 ? 0.15 : 1; for (const s of [-1, 1]) { shape(c, ell(f + s * r * 0.33, y - r * 0.2, r * 0.27, r * 0.33 * auf), "#fff", INK, 5); c.fillStyle = INK; c.beginPath(); c.arc(f + s * r * 0.33 + d * r * 0.04, y - r * 0.3 * auf, r * 0.13 * auf, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(f + s * r * 0.33 + r * 0.05, y - r * 0.36 * auf, r * 0.045, 0, TAU); c.fill(); }
            c.beginPath(); c.arc(f, y + r * 0.42, r * 0.13, 0, TAU); c.fillStyle = "#3c1c30"; c.fill(); strich(c, 4, INK);
            const w = smooth((t - 1.02) / 0.12); if (w > 0) at(c, x - d * r * 0.05, y - r * 0.93 - (1 - w) * 130, Math.sin(t * 6) * 0.05, 1, () => wollmaus(c, r * 0.4, t));
            c.restore();
          } : null };
      },
    },
    start(s) { SZ = s; },
    back(c, s, a) {
      SZ = s; const t = s.t, e = aus(s, 0.16), { XG, XK, XP, XS } = lageTor(s), r = 50 / s.gr, B = 280;
      einmal(s, "plopp", 0.1, () => a.shake(12)); einmal(s, "puh", 0.92, () => a.shake(18));
      const atem = smooth((t - 0.48) / 0.18) * (1 - smooth((t - 1.36) / 0.1)), pust = smooth((t - 0.86) / 0.06) * (1 - smooth((t - 1.34) / 0.1)), k = Math.max(0.001, back((t - 0.04) / 0.2)) * e, knall = smooth((t - 0.88) / 0.05) * (1 - smooth((t - 0.94) / 0.1));
      feld(c, s, () => {
        // Das Spiel hängt: Hintergrund verrutscht in zwei Streifen und wird ruhig dunkel, davor steht heil das Modul
        const ha = smooth((t - 0.12) / 0.04) * (1 - smooth((t - 0.86) / 0.04)); if (ha > 0) haenger(c, s, 40, ha);
        const dk = smooth((t - 0.06) / 0.1) * (1 - smooth((t - 0.88) / 0.06)); if (dk > 0) { c.fillStyle = `rgba(9,32,44,${0.52 * dk})`; c.fillRect(-900, -1400, 3600, 2000); }
        if (dk > 0.05) { const q = 9 * back((t - 0.14) / 0.16); if (q > 0) at(c, XK - 142, -236, 0, 1, () => { klotz(c, sprite("uhrrand", UHR.map(z => z.replace(/[^.]/g, "w"))), -5 * q * 1.16, -6 * q * 1.14, q * 1.15); klotz(c, sprite("uhr", UHR), -5 * q, -6 * q, q); }, dk); }
        // Staub schießt hinten heraus und rollt übers Feld
        const n = clamp((t - 0.9) / 0.34, 0, 1); if (n > 0) {
          const L = mix(40, 560, eo(n)), X0 = XK + B - 30, l = []; for (let i = 0; i < 17; i++) { const [u, v] = streu(i + 3), g = (0.45 + u * 0.55); l.push([X0 + 40 + u * L, -34 - v * 200 * g * eo(n * 1.4) + Math.sin(t * 6 + i) * 5, (34 + v * 26 + 44 * u) * smooth(n * 2.2) * (0.7 + 0.3 * e)]); }
          for (let i = 0; i < 9; i++) l.push([X0 + 30 + i / 8 * L, -26, (30 + (i % 3) * 12) * smooth(n * 2.5)]);
          c.save(); c.globalAlpha *= e; staubwolke(c, l);
          for (let i = 0; i < 11; i++) { const [u, v] = streu(i + 21), g = 10 + v * 12; at(c, X0 + 90 + u * L * 1.04, -60 - v * 270 * smooth(n * 1.4), i + (1 - n) * 6, 1, () => shape(c, q => { q.moveTo(-g, -g * 0.4); q.lineTo(-g * 0.1, -g); q.lineTo(g, -g * 0.2); q.lineTo(g * 0.5, g * 0.8); q.lineTo(-g * 0.7, g * 0.6); q.closePath(); }, i % 3 ? "#d99a4e" : "#a9652c", INK, 4)); }
          at(c, X0 + 40 + L * 0.8, -262 * smooth(n * 1.3) - 12, 0.5 + (1 - n) * 5, 1.12 * smooth(n * 2), () => socke(c)); at(c, X0 + 40 + L * 0.42, -262 * smooth(n * 1.3), -0.35 - (1 - n) * 6, 1.18 * smooth(n * 2), () => gummibaer(c));
          c.restore();
        }
        // Modul: Öffnung mit Kontakten zum Schützen, hinten die Klappe zum Gegner
        const augen = smooth((t - 0.5) / 0.1) * (t < 0.88 ? 1 : 0), klappe = 0.5 * augen + 2.0 * back((t - 0.88) / 0.14) * (t > 0.88 ? 1 : 0) + (t > 1 ? Math.sin(t * 34) * 0.05 * pust : 0);
        K.schatten(c, XK + 110, 200, 0.34 * k, 4); at(c, XK + 140, 0, (t < 0.4 ? Math.sin(t * 22) * 0.04 * (1 - t / 0.4) : 0) + knall * 0.05, 1, () => { c.translate(-140, 0); c.scale(-1, 1); kassette(c, t, knall + pust * 0.3, augen, klappe); }, k);
        // Schütze: hüpft vor die Öffnung, wird kugelrund und pustet mit dicken Backen hinein
        const h1 = smooth((t - 0.1) / 0.28), rr = r * (1 + atem * (0.72 - 0.14 * pust)), x = mix(XS, XP, h1) - atem * (1 - pust) * 16 + Math.sin(t * 40) * 1.5 * pust, y = -rr * 1.04 - Math.sin(h1 * Math.PI) * 150 * (h1 < 1 ? 1 : 0), lx = rr * 1.22, ly = -rr * 0.02;
        K.schatten(c, x, rr, 0.3 * e, 3); c.save(); c.globalAlpha *= 0.8 * e; c.beginPath(); c.ellipse(x, 3, rr * 1.12, 12, 0, 0, TAU); strich(c, 4, s.col); c.restore();
        if (pust > 0.05 && e > 0.03) { // Luftstoß verschwindet in der Öffnung
          const mx = x + lx + rr * 0.1, my = y + ly + rr * 0.07, zx = XK + 6, zy = -150, l = Math.hypot(zx - mx, zy - my);
          c.save(); c.beginPath(); c.rect(-400, -900, XK - 62 + 400, 1000); c.moveTo(XK - 62, -52); c.lineTo(XK - 14, -34); c.lineTo(XK - 14, -280); c.lineTo(XK - 62, -272); c.closePath(); c.clip(); at(c, mx, my, Math.atan2(zy - my, zx - mx), 1, () => luftstoss(c, l, t, pust)); c.restore();
        }
        if (e > 0.03) at(c, x, y, -0.12 * atem * (1 - pust) + 0.07 * pust, e, () => {
          const hk = charById(s.ch).skin, eigen = hk === ROT;
          K.drawHead(c, s.ch, 0, 0, rr, { dir: 1, mood: atem > 0.3 ? "puste" : "", look: 0, t, rund: atem, schnute: atem > 0.3 });
          if (atem > 0.25 && !eigen) for (const q of [-1, 1]) { shape(c, ell(q * rr * 0.72, rr * 0.5, rr * 0.38, rr * 0.35), K.shade(hk, 0.12), INK, 6); shape(c, ell(q * rr * 0.72 - rr * 0.1, rr * 0.45, rr * 0.13, rr * 0.07, -0.4), "#fff", null); }
          if (atem > 0.3) at(c, eigen ? lx : rr, ly, 0, 1, () => schnute(c, rr));
          K.drawWornShoe(c, "weltschuh", rr * 0.05, rr * 1.0, r * 0.58, 1, s.col, 0, t);
          // Einatmen: Luft strömt in Bögen zum Mund
          const ein = atem * (1 - pust); if (ein > 0.1) { c.save(); c.globalAlpha *= ein; for (const [f, lw] of [["#0a1230", 15], ["#ffffff", 7]]) { c.beginPath(); for (const [i, h] of [[0, -1], [1, 0], [2, 1]]) { const q = 1 - (t * 2.2 + i * 0.33) % 1, a = lx + rr * 0.3; c.moveTo(a + 26 + q * 26, ly + h * (18 + q * 20)); c.quadraticCurveTo(a + 60 + q * 24, ly + h * 34, a + 82 + q * 26, ly + h * (62 + q * 16)); } strich(c, lw, f); } c.restore(); }
        });
      });
    },
    front(c, s) {
      const t = s.t, e = aus(s, 0.16);
      // Schriftzug aus Klötzen springt beim Pusten auf den dunklen Schirm
      const k1 = smooth((t - 0.98) / 0.05); if (k1 > 0 && e > 0.03) { const q = 12.5 * (0.7 + 0.3 * back((t - 0.98) / 0.16)), l = torwort(); c.save(); c.globalAlpha *= k1 * e; c.translate(M, -42); c.rotate(-0.04); glow(c, 0, 0, 360, "169,214,83", 0.3); c.scale(q, q); c.imageSmoothingEnabled = false; c.drawImage(torrand(), -26, -10); c.drawImage(l, -l.width / 2, -l.height / 2); c.restore(); }
    },
  },
};

// ---------- Startseite: unter dem Deckenzelt ----------
function teddy(c, t) { // Mitte des Kopfes 0,0
  const F1 = "#c98146", F2 = "#a05f30", BA = "#f6ddb0";
  shape(c, ell(-6, 218, 128, 150), F1, INK, 9); inside(c, ell(-6, 218, 124, 146), () => { shape(c, ell(14, 236, 82, 100), BA, null); c.fillStyle = "rgba(90,40,20,.25)"; c.beginPath(); c.ellipse(-104, 250, 60, 150, 0, 0, TAU); c.fill(); });
  for (const [x, a] of [[-90, 0.25], [92, -0.25]]) { shape(c, ell(x, 338, 60, 48, a), F1, INK, 8); shape(c, ell(x, 344, 34, 26, a), BA, null); }
  for (const s of [-1, 1]) { shape(c, ell(s * 80, -72, 40), F1, INK, 8); shape(c, ell(s * 80, -70, 22), BA, null); }
  shape(c, ell(0, 0, 118, 102), F1, INK, 9); inside(c, ell(0, 0, 114, 98), () => { glow(c, 80, 30, 130, "255,214,130", 0.75); c.fillStyle = "rgba(90,40,20,.28)"; c.beginPath(); c.ellipse(-104, 30, 48, 110, 0.2, 0, TAU); c.fill(); });
  c.beginPath(); c.moveTo(-4, -98); c.quadraticCurveTo(6, -70, 0, -42); strich(c, 4, F2); for (const y of [-84, -66]) { c.beginPath(); c.moveTo(-9, y); c.lineTo(13, y + 2); strich(c, 4, F2); }
  shape(c, ell(26, 32, 52, 42), BA, INK, 6); shape(c, ell(34, 8, 19, 14), INK, null); shape(c, ell(29, 4, 6, 4), "#fff", null);
  for (const s of [-1, 1]) { shape(c, ell(18 + s * 46, -20, 15, 17), INK, null); shape(c, ell(24 + s * 46, -26, 5, 6), "#fff", null); }
  c.beginPath(); c.moveTo(-46, -52); c.quadraticCurveTo(-28, -64, -12, -54); c.moveTo(48, -56); c.quadraticCurveTo(64, -66, 78, -54); strich(c, 6, F2);
  // Pfote vor dem Mund
  c.beginPath(); c.moveTo(-96, 150); c.quadraticCurveTo(-80, 90, 14, 70); strich(c, 66, INK); strich(c, 50, F1); shape(c, ell(24, 62, 33, 29, -0.3), F1, INK, 8); c.beginPath(); c.moveTo(-80, 128); c.quadraticCurveTo(-60, 96, 14, 72); strich(c, 40, F1); c.beginPath(); for (const [x, y] of [[34, 44], [46, 54]]) { c.moveTo(x, y); c.lineTo(x - 10, y + 13); } strich(c, 5, INK);
}
function batterie(c) { shape(c, box(44, -10, 14, 20, 4), CREMED, INK, 5); shape(c, box(-56, -25, 104, 50, 10), lin(c, -25, 25, [[0, P[1]], [0.5, P[2]], [1, P[3]]]), INK, 7); c.fillStyle = GELB; c.fillRect(12, -21, 32, 42); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(-46, -17, 84, 7); c.fillStyle = INK; c.fillRect(22, -3, 14, 6); c.fillRect(26, -7, 6, 14); }
function keks(c) { const p = q => { q.arc(0, 0, 66, 0.15, TAU - 0.95); q.quadraticCurveTo(22, -48, 22, -30); q.quadraticCurveTo(6, -14, 28, -4); q.quadraticCurveTo(38, 14, 65, 10); q.closePath(); }; c.save(); c.translate(0, 9); shape(c, p, "#9c5b22", INK, 8); c.restore(); shape(c, p, "#e2a452", INK, 7); inside(c, p, () => { c.fillStyle = "#f3c57c"; c.beginPath(); c.ellipse(-18, -22, 42, 30, -0.4, 0, TAU); c.fill(); }); for (const [x, y, r] of [[-34, -18, 9], [-6, -42, 8], [-20, 14, 10], [12, 34, 9], [-46, 20, 6], [0, -10, 7]]) { shape(c, ell(x, y, r, r * 0.85), "#5b2a1c", null); shape(c, ell(x - 2, y - 3, r * 0.35, r * 0.25), "#a0623e", null); } }
const START_FALTEN = [-1.32, -1.08, -0.86, -0.66, -0.47, -0.29, -0.12, 0.06, 0.24, 0.42, 0.61, 0.82, 1.05, 1.3];
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round"; c.fillStyle = NACHT; c.fillRect(0, 0, 1280, 720);
  // Zelt: Falten strahlen von der Spitze aus
  const S = [640, -110]; START_FALTEN.forEach((a, i) => { const p = (w, l) => [S[0] + Math.sin(w) * l, S[1] + Math.cos(w) * l], b = START_FALTEN[i + 1] ?? 1.6, m = (a + b) / 2; c.beginPath(); c.moveTo(...S); c.lineTo(...p(a, 1500)); c.lineTo(...p(m, 1500)); c.closePath(); c.fillStyle = "#2c3a92"; c.fill(); c.beginPath(); c.moveTo(...S); c.lineTo(...p(b - 0.035, 1500)); c.lineTo(...p(b, 1500)); c.closePath(); c.fillStyle = "#121a4e"; c.fill(); });
  for (let i = 0; i < 40; i++) { const [u, v] = streu(i * 3 + 5), x = u * 1280, y = 20 + v * 500; if (Math.abs(x - 640) < 200 && y < 130) continue; sternchen(c, x, y, 9 + (i % 4) * 3.4, i, i % 3 ? "#ffd75a" : "#fff0b8"); }
  glow(c, 660, 370, 640, "255,160,66", 0.62, 0.8);
  // Öffnung hinten rechts: Zimmer mit Tür
  const oe = q => { q.moveTo(912, 560); q.quadraticCurveTo(930, 330, 1064, 236); q.quadraticCurveTo(1090, 222, 1112, 240); q.quadraticCurveTo(1232, 340, 1262, 560); q.closePath(); };
  shape(c, oe, "#141237", INK, 9); inside(c, oe, () => {
    c.fillStyle = lin(c, 220, 470, [[0, "#1a1a4a"], [1, "#25245c"]]); c.fillRect(880, 200, 420, 290); c.fillStyle = "#1a1638"; c.fillRect(880, 472, 420, 120);
    shape(c, box(1000, 180, 176, 292, 4), "#3a3572", INK, 6); for (const y of [256, 356]) for (const x of [1018, 1096]) shape(c, box(x, y, 62, 82, 5), "#322d66", "#1f1b47", 4); shape(c, ell(1160, 364, 8), GELB, INK, 4);
    // Licht: Spalt unten und an der Seite
    glow(c, 1088, 474, 170, "255,214,110", 0.85, 0.5); c.fillStyle = "#fff0a8"; c.fillRect(1003, 456, 170, 17); c.fillRect(996, 200, 6, 272); c.fillStyle = lin(c, 472, 560, [[0, "rgba(255,222,120,.85)"], [1, "rgba(255,200,90,.1)"]]); c.beginPath(); c.moveTo(1003, 473); c.lineTo(1173, 473); c.lineTo(1230, 570); c.lineTo(950, 570); c.fill();
    for (const x of [1062, 1118]) { c.fillStyle = "#1c1638"; c.beginPath(); c.moveTo(x - 20, 474); c.quadraticCurveTo(x - 22, 455, x, 454); c.quadraticCurveTo(x + 22, 455, x + 20, 474); c.fill(); c.beginPath(); c.arc(x, 455, 7, 0, TAU); c.fill(); c.fillStyle = "rgba(28,22,56,.62)"; c.beginPath(); c.moveTo(x - 20, 474); c.lineTo(x + 20, 474); c.lineTo(x + 30 + (x - 1090) * 0.5, 570); c.lineTo(x - 26 + (x - 1090) * 0.5, 570); c.fill(); }
  });
  c.beginPath(); c.moveTo(906, 566); c.quadraticCurveTo(924, 326, 1062, 230); c.quadraticCurveTo(1090, 214, 1116, 234); c.quadraticCurveTo(1240, 338, 1270, 566); strich(c, 26, INK); strich(c, 15, "#3d4cb0");
  // Matratze
  shape(c, q => { q.moveTo(-20, 560); q.quadraticCurveTo(300, 520, 640, 530); q.quadraticCurveTo(1000, 520, 1300, 556); q.lineTo(1300, 760); q.lineTo(-20, 760); q.closePath(); }, lin(c, 520, 720, [[0, "#f0c98e"], [1, "#a9705c"]]), INK, 8); c.save(); c.beginPath(); for (const [x, y, z] of [[60, 640, 200], [1020, 700, 1240], [30, 700, 180]]) { c.moveTo(x, y); c.quadraticCurveTo((x + z) / 2, y - 18, z, y); } strich(c, 6, "rgba(150,84,70,.55)"); c.restore();
  // Lichtkegel
  const L = [392, 498]; c.save(); c.globalCompositeOperation = "screen"; c.beginPath(); c.moveTo(L[0] - 10, L[1] - 38); c.lineTo(960, 60); c.lineTo(960, 470); c.lineTo(L[0] + 10, L[1] + 38); c.closePath(); c.fillStyle = linX(c, L[0], 960, [[0, "rgba(255,240,170,.85)"], [0.5, "rgba(255,220,130,.42)"], [1, "rgba(255,210,120,0)"]]); c.fill(); c.restore();
  // Konsole
  shape(c, ell(640, 700, 420, 40), "rgba(60,20,50,.35)", null);
  const ko = d => q => { q.moveTo(392, 506 + d); q.lineTo(888, 506 + d); q.quadraticCurveTo(916, 506 + d, 926, 532 + d); q.lineTo(984, 650 + d); q.quadraticCurveTo(996, 684 + d, 950, 684 + d); q.lineTo(330, 684 + d); q.quadraticCurveTo(284, 684 + d, 296, 650 + d); q.lineTo(354, 532 + d); q.quadraticCurveTo(364, 506 + d, 392, 506 + d); q.closePath(); };
  shape(c, ko(32), ROTDD, INK, 9); shape(c, ko(0), lin(c, 506, 684, [[0, ROTD], [0.3, ROT], [1, ROTH]]), INK, 8);
  const sr = k => q => { q.moveTo(462 - k, 516 - k * 0.6); q.lineTo(818 + k, 516 - k * 0.6); q.lineTo(842 + k, 606 + k * 0.5); q.lineTo(438 - k, 606 + k * 0.5); q.closePath(); }; shape(c, sr(13), RAND, INK, 6); shape(c, sr(0), P[1], INK, 4);
  inside(c, sr(0), () => { c.fillStyle = P[0]; c.fillRect(430, 510, 420, 40); for (let i = 0; i < 22; i++) { const g = 14 + Math.round(1.5 * Math.sin(i * 0.9)) * 7; c.fillStyle = P[2]; c.fillRect(432 + i * 19, 606 - g, 20, g + 4); } });
  c.save(); c.translate(0, 0); c.transform(1, 0, -0.18, 0.72, 0, 0); kreuz(c, 392 + 0.18 * 878, 878, 58, 0, 6); c.restore(); for (const [x, y] of [[858, 652], [912, 612]]) at(c, x, y, 0, 1, () => knopf(c, 0, 0, 30, 0, 6), 0.72);
  // grünes Licht vom Schirm nach oben
  c.save(); c.globalCompositeOperation = "screen"; c.beginPath(); c.moveTo(450, 600); c.lineTo(380, 250); c.lineTo(900, 250); c.lineTo(830, 600); c.closePath(); c.fillStyle = lin(c, 250, 600, [[0, "rgba(170,230,90,0)"], [0.6, "rgba(180,235,95,.16)"], [1, "rgba(190,240,100,.7)"]]); c.fill(); c.restore();
  h.kopf(640, 398, 126, { mood: "happy", look: 0 });
  c.save(); c.globalCompositeOperation = "soft-light"; glow(c, 640, 580, 210, "200,255,90", 0.9, 0.7); c.restore();
  for (let i = 0; i < 34; i++) { const [u, v] = streu(i + 4), q = (u + t * 0.02) % 1, x = mix(380, 930, q), w = mix(30, 200, q), y = mix(490, 290, q) + (v - 0.5) * 2 * w + Math.sin(t + i) * 6; if (Math.abs(x - 640) < 130 && y > 230) continue; c.fillStyle = `rgba(255,248,205,${0.5 + 0.4 * v})`; c.beginPath(); c.arc(x, y, 2 + (i % 4) * 1.2, 0, TAU); c.fill(); }
  // Teddy mit Taschenlampe
  at(c, 176, 372, 0, 1, () => teddy(c, t)); at(c, L[0], L[1], -0.26, 0.86, () => taschenlampe(c, 1, true, true)); glow(c, L[0] + 4, L[1], 70, "255,250,200", 0.85);
  c.beginPath(); c.moveTo(238, 500); c.quadraticCurveTo(262, 540, 292, 532); strich(c, 62, INK); strich(c, 47, "#c98146"); shape(c, ell(228, 486, 32, 26, 0.4), "#c98146", null); shape(c, ell(300, 522, 34, 29, -0.3), "#d9925a", INK, 8);
  // Proviant
  at(c, 1066, 626, -0.12, 1, () => batterie(c)); at(c, 1120, 676, 0.3, 1, () => batterie(c)); at(c, 1206, 632, 0.2, 0.98, () => keks(c)); for (const [x, y, r] of [[1256, 566, 9], [1146, 588, 7], [1262, 700, 8]]) shape(c, ell(x, y, r, r * 0.8), "#e2a452", INK, 4);
}

export default {
  name: "Unter der Bettdecke", satz: "Licht aus, Decke drüber, weiterspielen: eine Saison in einer alten Handkonsole.", zeit: 2,
  arena, hinten: hintenA, vorn: vornA,
  lage: t => { const z = weg(t), k = kippung(t), h = Math.abs(Math.sin(z * 3.4 + 0.6)); return { p: [{ x: M - 400 + z * 60, dir: 1, mood: "angry", vx: 0, vy: 0 }, { x: M + 610 + z * 90, dir: -1, mood: Math.abs(k) > 0.3 ? "sad" : "", vx: 0, vy: 0 }], b: { x: M + 440 + z * 300, y: G - 30 - h * 46, r: 30, vx: k * 430, vy: 0, a: z * 9 } }; },
  kopf: {
    name: "Knopfauge Knut", char: { skin: ROT, hair: NACHT, acc: "#ff6a4d" }, stil: knut,
    superName: "Um die Ecke", superSatz: "Der Ball fliegt links aus dem Bild und kommt rechts wieder herein. Ein Pfeil zeigt wo.", superFarbe: "#a9d653",
    superbild: {
      zeit: 1, arena: "stadion", chars: ["idee", "nala"], schuhe: undefined,
      lage: t => ({ p: [{ x: M - 420, h: 0, dir: -1, mood: "angry", kick: 1.2 }, { x: M + 330, h: 0, dir: 1, mood: "sad" }], b: { x: 6 - (t - 1) * 500, y: 250, r: 34, vx: 0, vy: 0, a: t * 5 } }),
      hinten(c, s) { ecke(c, s.t, 0); ecke(c, s.t, 1); },
      vorn(c, s) { maleBall(c, s.b.x, s.b.y, 40, s.t * 5); maleBall(c, W + s.b.x, s.b.y, 40, s.t * 5); },
    },
  },
  schuh, ball, rahmen, tor, knopf: GELB, start,
};
