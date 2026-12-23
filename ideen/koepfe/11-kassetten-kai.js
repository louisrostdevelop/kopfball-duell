// Kassetten-Kai: Musikkassette mit Spulen als Augen. Super: Der Ball fährt seinen letzten Weg auf dem Tonband zurück.
import * as K from "../kit.js";
const { INK, G, M, FT, W, TAU, at, box, ell, glow, inside, lin, linX, poly, schatten, shape, star, strich } = K;
const L = 0.085, PI = Math.PI;                                                       // Kontur im Kopfmaß (Radius 1)
const BRAUN = "#6b3a1f", BRAUND = "#46210f", GLANZ = "#d08a4c", CREME = "#fff1cf";

// ---------- Tonband: breiter Streifen mit Glanz ----------
/** Punkte auf einer Kette von Bezierstücken [[x,y] Start, [c1, c2, Ende], ...] */
function kette(start, stuecke, n = 24) {
  const aus = [[...start]]; let [x0, y0] = start;
  for (const [x1, y1, x2, y2, x3, y3] of stuecke) {
    for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; aus.push([v ** 3 * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u ** 3 * x3, v ** 3 * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u ** 3 * y3]); }
    x0 = x3; y0 = y3;
  }
  return aus;
}
const linie = p => c => p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
/** Parallel verschobene Kette */
const neben = (p, d) => p.map(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * d, y + (b[0] - a[0]) / l * d]; });
function band(c, p, w, k, weiss, licht) {
  const z = (q, b, f) => { c.beginPath(); linie(q)(c); strich(c, b, f); };
  if (weiss) z(p, w + k * 3.6, "#fff");
  z(p, w + k * 2, INK); z(p, w, BRAUN); z(neben(p, w * 0.24), w * 0.3, BRAUND); z(neben(p, -w * 0.26), w * (licht ? 0.24 : 0.16), licht || GLANZ);
}

// ---------- Kopf (Radius = 1, Mitte 0,0, Blick nach rechts) ----------
const FARBE = {
  "": ["#ff9a3c", "#f4701c", "#c94a10"], happy: ["#ffb04a", "#ff8220", "#d9570f"],
  sad: ["#e8a467", "#cf7a43", "#985030"], angry: ["#ff7436", "#e8421a", "#a3210f"],
};
const EY = -0.26, AUGEN = [[-0.56, EY], [0.6, EY]];                                   // Höhe und Mitten der Spulenaugen
const gehaeuse = box(-1.34, -1.02, 2.68, 1.86, 0.2);
const trapez = c => { c.moveTo(-0.74, 0.46); c.lineTo(0.74, 0.46); c.quadraticCurveTo(0.82, 0.46, 0.84, 0.54); c.lineTo(0.98, 1.0); c.quadraticCurveTo(1, 1.1, 0.9, 1.1); c.lineTo(-0.9, 1.1); c.quadraticCurveTo(-1, 1.1, -0.98, 1.0); c.lineTo(-0.84, 0.54); c.quadraticCurveTo(-0.82, 0.46, -0.74, 0.46); c.closePath(); };
const herz = (x, y, r) => c => { c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.35); c.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r); c.closePath(); };

/** Auge = Bandspule: Wickel, cremefarbene Scheibe, dunkles Loch mit sechs Zähnen */
function spule(c, x, y, m, dreh, wickel, blick, s) {
  const R = wickel - 0.135, wut = m === "angry", froh = m === "happy", trist = m === "sad";
  shape(c, ell(x, y, wickel), BRAUND, INK, 0.05);
  for (const [r, f] of [[wickel - 0.03, "#7d4626"], [wickel - 0.065, "#5a2d17"]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); strich(c, 0.022, f); }
  c.beginPath(); c.arc(x, y, wickel - 0.045, -2.5, -1.4); strich(c, 0.05, GLANZ);
  shape(c, ell(x, y, R), lin(c, y - R, y + R, [[0, "#fffdf4"], [0.6, "#fff6df"], [1, "#e9d3a8"]]), INK, 0.055);
  inside(c, ell(x, y, R - 0.02), () => {
    const px = x + Math.cos(blick) * 0.11, py = y + Math.sin(blick) * 0.11 + (trist ? 0.03 : 0), pr = (wut ? 0.2 : froh ? 0.3 : trist ? 0.28 : 0.275) * R / 0.405;
    shape(c, ell(px, py, pr + 0.05), lin(c, py - 0.3, py + 0.3, [[0, "#0f7f80"], [1, "#4fdcc8"]]), INK, 0.03); shape(c, ell(px, py, pr), INK, null);
    for (let i = 0; i < 6; i++) at(c, px, py, dreh + i * TAU / 6, 1, () => shape(c, box(pr * 0.66, -pr * 0.15, pr * 0.3, pr * 0.3, 0.02), "#fff6df", null));
    shape(c, ell(px - pr * 0.24, py - pr * 0.26, pr * 0.27), "#fff", null); if (froh || trist) shape(c, ell(px + pr * 0.26, py + pr * 0.26, pr * 0.14), "#fff", null);
    if (froh) { c.beginPath(); c.ellipse(x, y + R + 0.16, 0.56, 0.36, 0, 0, TAU); c.fillStyle = "#ffab4d"; c.fill(); strich(c, 0.075, INK); }
    if (trist) { c.beginPath(); c.ellipse(x, y + R, 0.44, 0.17, 0, 0, TAU); c.fillStyle = "#a9e6ff"; c.fill(); strich(c, 0.03, "#fff"); }
    // Lider: gelassen, wütend schräg, traurig nach außen hängend
    const lid = { "": [-0.3, -0.33], sad: [-0.02, -0.26], angry: [-0.3, -0.02], happy: null }[m];
    if (lid) { const [au, inn] = lid, l = y + (s < 0 ? au : inn), r = y + (s < 0 ? inn : au); shape(c, poly([[x - 0.5, y - 0.6], [x + 0.5, y - 0.6], [x + 0.5, r], [x - 0.5, l]]), FARBE[m][1], INK, 0.075); }
  });
  if (wut) inside(c, ell(x, y, R - 0.02), () => shape(c, poly([[x - 0.5, y + 0.6], [x + 0.5, y + 0.6], [x + 0.5, y + 0.23], [x - 0.5, y + 0.23]]), FARBE[m][1], INK, 0.07));
  shape(c, ell(x, y, R), null, INK, 0.055);
}
function mund(c, m) {
  if (m === "happy") {
    const p = c => { c.moveTo(-0.44, 0.56); c.quadraticCurveTo(0.05, 0.66, 0.54, 0.56); c.bezierCurveTo(0.5, 1.13, -0.4, 1.13, -0.44, 0.56); c.closePath(); };
    shape(c, p, "#6d1524", null); inside(c, p, () => { shape(c, ell(0.06, 1.02, 0.27, 0.17), "#ff7a86", null); shape(c, box(-0.5, 0.5, 1.1, 0.19, 0), "#fff", null); }); shape(c, p, null, INK, 0.075);
  } else if (m === "sad") { c.beginPath(); c.moveTo(-0.26, 0.9); c.bezierCurveTo(-0.14, 0.62, -0.02, 0.86, 0.08, 0.76); c.bezierCurveTo(0.18, 0.66, 0.28, 0.7, 0.36, 0.92); strich(c, L, INK); }
  else if (m === "angry") {
    const p = c => { c.moveTo(-0.4, 0.9); c.quadraticCurveTo(0.05, 0.5, 0.5, 0.86); c.quadraticCurveTo(0.5, 1.0, 0.42, 1.0); c.lineTo(-0.32, 1.0); c.quadraticCurveTo(-0.42, 1, -0.4, 0.9); c.closePath(); };
    shape(c, p, "#fff", INK, 0.075); for (const x of [-0.17, 0.05, 0.27]) { c.beginPath(); c.moveTo(x, 0.73); c.lineTo(x, 0.99); strich(c, 0.045, INK); }
  } else { c.beginPath(); c.moveTo(-0.24, 0.74); c.quadraticCurveTo(0.12, 1.02, 0.42, 0.66); strich(c, L, INK); c.beginPath(); c.moveTo(0.34, 0.62); c.quadraticCurveTo(0.44, 0.61, 0.5, 0.7); strich(c, 0.065, INK); }
}
const note = (c, x, y, g, rot, doppel) => at(c, x, y, rot, g, () => {
  const teile = (w, f) => { for (const a of doppel ? [-0.3, 0.32] : [0]) { c.beginPath(); c.ellipse(a - 0.13, 0.36, 0.17, 0.125, -0.35, 0, TAU); c.fillStyle = f; c.fill(); if (w > 0.12) strich(c, w - 0.1, f); c.beginPath(); c.moveTo(a, 0.32); c.lineTo(a, -0.4); strich(c, w, f); } c.beginPath(); if (doppel) { c.moveTo(-0.3, -0.38); c.lineTo(0.32, -0.44); } else { c.moveTo(0, -0.4); c.quadraticCurveTo(0.06, -0.12, 0.3, -0.06); } strich(c, w + 0.07, f); };
  teile(0.44, "#fff"); teile(0.27, INK); teile(0.1, "#ffd23f");
});
const bleistift = (c, x, y, rot) => at(c, x, y, rot, 1, () => {
  const r = box(-0.13, -0.75, 0.26, 1.3, 0.02); c.beginPath(); r(c); box(-0.13, -0.92, 0.26, 0.3, 0.07)(c); strich(c, 0.24, "#fff");
  shape(c, r, "#ffd23f", INK, 0.065); shape(c, box(0.03, -0.7, 0.07, 1.2, 0), "#e39a14", null); shape(c, box(-0.13, -0.94, 0.26, 0.22, 0.07), "#ff7f8f", INK, 0.065); shape(c, box(-0.14, -0.76, 0.28, 0.12, 0.02), "#d6dbe6", INK, 0.05);
});
/** Bandsalat: zerzauste Schlaufen über dem Gehäuse, darin ein Bleistift zum Aufwickeln */
function salat(c, t, hinten) {
  const w = Math.sin(t * 2) * 0.03, d = 0.11;
  if (hinten) {
    band(c, kette([-0.75, -0.8], [[-1.5, -1.0, -1.5, -1.75, -0.95, -1.7 + w], [-0.4, -1.66, -0.55, -1.0, -0.95, -1.1], [-1.35, -1.2, -0.9, -2.05, -0.2, -1.95 + w], [0.4, -1.86, 0.2, -1.1, -0.25, -1.2], [-0.7, -1.3, 0.1, -2.1, 0.75, -1.85], [1.25, -1.62, 0.95, -1.0, 0.55, -1.15], [0.2, -1.35, 1.0, -1.85, 1.35, -1.45], [1.55, -1.15, 1.2, -0.9, 0.9, -0.8]]), d, 0.055, true);
    return;
  }
  bleistift(c, 0.42, -1.5, 0.62);
  band(c, kette([-0.6, -0.95], [[-0.95, -1.35, -0.45, -1.7, -0.1, -1.45], [0.2, -1.2, -0.15, -0.95, -0.35, -1.15], [-0.45, -1.5, 0.3, -1.65, 0.62, -1.3], [0.8, -1.05, 0.5, -0.95, 0.3, -1.0]]), d, 0.055);
  band(c, kette([-0.98, -0.95], [[-1.25, -1.15, -1.5, -0.9, -1.42, -0.55], [-1.3, -0.2, -1.6, 0.0, -1.52, 0.35], [-1.44, 0.62, -1.7, 0.7, -1.66, 0.86 + w]]), d, 0.055, true);
}
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    deck = c.globalAlpha;
    c.save(); c.translate(x, y); c.scale(r * dir, r); (r < 30 ? klein : kopf)(c, o.mood || "", o, dir); c.restore();
    c.globalAlpha = 0;                                                               // eigene Silhouette statt der runden Grundform
  },
  face: { eye: "shades", brow: "none", blush: false, under(c) { c.globalAlpha = deck; }, mouth() {} },
};
let deck = 1;
/** Kleinformat (Anzeigetafel, Symbol): nur Gehäuse, Locke, Augen und Stift */
function klein(c, m) {
  const f = FARBE[m], k = 0.13;
  at(c, 1.0, -1.05, 0.36, 1.35, () => { const p = box(-0.17, -0.8, 0.34, 1.2, 0.06); c.beginPath(); p(c); strich(c, 0.36, "#fff"); shape(c, p, "#ffd23f", INK, k); shape(c, box(-0.17, -0.8, 0.34, 0.36, 0.08), "#ff7f8f", INK, k); });
  const lo = kette([0.15, -0.9], [[0.1, -1.6, -0.5, -2.0, -0.95, -1.75], [-1.42, -1.44, -1.0, -1.0, -0.66, -1.26]]);
  for (const [w, q] of [[0.7, "#fff"], [0.46, INK], [0.24, "#a35c30"]]) { c.beginPath(); linie(lo)(c); strich(c, w, q); } c.beginPath(); linie(neben(lo, -0.05))(c); strich(c, 0.1, "#ffd9a6");
  for (const p of [gehaeuse, trapez]) { c.beginPath(); p(c); strich(c, 0.36, "#fff"); }
  shape(c, gehaeuse, f[0], INK, k); shape(c, trapez, f[1], INK, k);
  for (const [x] of AUGEN) {
    shape(c, ell(x, EY, 0.55), "#fffaf0", INK, k); shape(c, ell(x + 0.12, EY + 0.02, 0.3), INK, null); shape(c, ell(x + 0.02, EY - 0.1, 0.12), "#fff", null);
    if (m === "angry") { const s = Math.sign(x); c.beginPath(); c.moveTo(x + s * 0.6, EY - 0.62); c.lineTo(x - s * 0.45, EY - 0.22); strich(c, 0.22, INK); }
  }
}
function kopf(c, m, o, dir) {
  const t = o.t || 0, f = FARBE[m], blick = dir > 0 ? (o.look ?? 0) : PI - (o.look ?? PI), dreh = o.dreh ?? (m === "happy" ? t * 5 : 0.18);
  if (m === "happy") { c.translate(0, -0.12 - Math.abs(Math.sin(t * 6)) * 0.05); c.rotate(-0.13); }
  if (m === "sad") { c.translate(0, 0.04); c.rotate(0.045); salat(c, t, true); }
  if (m === "angry") c.rotate(0.05);
  if (m !== "sad") bleistift(c, 1.02, -1.0, m === "angry" ? 0.75 : 0.36);              // Bleistift zum Aufwickeln, wie hinterm Ohr
  if (m === "happy") {                                                               // das Band tanzt als Notenzeile davon
    band(c, kette([-0.5, -0.85], [[-0.7, -1.3, -1.25, -1.1, -1.32, -1.5], [-1.4, -2.0, -0.75, -2.05, -0.6, -1.7], [-0.45, -1.35, -0.1, -1.4, 0.05, -1.7], [0.2, -2.05, 0.55, -1.95, 0.68, -1.75]]), 0.17, 0.06, true, "#ffc98a");
  }
  if (m === "") {                                                                    // Bandschlaufe als Tolle
    const w = Math.sin(t * 2) * 0.03; band(c, kette([0.2, -0.9], [[0.1, -1.5, -0.5, -1.95 + w, -0.95, -1.72 + w], [-1.4, -1.46, -1.02, -1.02, -0.72, -1.24], [-0.5, -1.42, -0.72, -1.62, -0.9, -1.5]]), 0.2, 0.065, true, "#ffc98a");
  }
  // Gehäuse mit Tiefe
  const tiefe = c => { c.save(); c.translate(-0.1, -0.09); gehaeuse(c); c.restore(); };
  for (const p of [tiefe, gehaeuse, trapez]) { c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); }
  shape(c, tiefe, f[2], INK, L); shape(c, poly([[-1.38, -1.08], [-1.3, -0.98], [-1.3, 0.7], [-1.4, 0.6]]), f[2], null);
  shape(c, gehaeuse, lin(c, -1, 0.85, [[0, f[0]], [0.55, f[1]], [1, f[2]]]), INK, L);
  c.beginPath(); c.moveTo(-1.18, -0.94); c.lineTo(1.12, -0.94); strich(c, 0.05, "rgba(255,240,200,.7)");
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 1.18, 0.0 + i * 0.1); c.lineTo(s * 1.27, i * 0.1); strich(c, 0.035, "rgba(90,20,0,.45)"); }
  // Etikett: Creme mit Streifen
  const et = box(-1.12, -0.84, 2.24, 1.22, 0.1);
  shape(c, et, m === "sad" ? "#f1e2bf" : CREME, INK, 0.055);
  inside(c, et, () => { [["#e4572e", 0.02], ["#ffb52e", 0.2]].forEach(([q, y]) => { c.fillStyle = q; c.fillRect(-1.12, y, 2.24, 0.18); }); });
  shape(c, et, null, INK, 0.055);
  shape(c, box(-0.52, EY - 0.16, 1.04, 0.4, 0.1), "#2c1a22", INK, 0.055);
  shape(c, herz(0.03, -0.8, 0.13), "#ff3d5e", INK, 0.04);
  spule(c, ...AUGEN[0], m, dreh, 0.63, blick, -1); spule(c, ...AUGEN[1], m, dreh + 0.5, 0.57, blick, 1);
  if (m === "happy") for (const [x, w] of [[AUGEN[0][0], 0.63], [AUGEN[1][0], 0.57]]) for (const a of [0.2, PI + 0.2]) { c.beginPath(); c.arc(x, EY, w - 0.045, a + t * 5, a + t * 5 + 1); strich(c, 0.05, "#ffe3b0"); }
  // Trapez mit Wangenlöchern
  shape(c, trapez, lin(c, 0.46, 1.1, [[0, f[0]], [1, f[1]]]), INK, L);
  c.beginPath(); c.moveTo(-0.7, 0.54); c.lineTo(0.7, 0.54); strich(c, 0.04, "rgba(255,240,200,.6)");
  for (const x of [-0.66, 0.72]) { shape(c, ell(x, 0.82, 0.15, 0.11), "#ff5a5f", null); }
  mund(c, m);
  for (const [x, y] of [[-1.23, -0.91], [1.23, -0.91], [-1.21, 0.71], [1.21, 0.71]]) { shape(c, ell(x, y, 0.075), "#e6ebf5", INK, 0.045); c.beginPath(); c.moveTo(x - 0.035, y - 0.035); c.lineTo(x + 0.035, y + 0.035); strich(c, 0.03, INK); }
  if (m !== "angry") for (const p of m === "sad" ? [[-1.08, -0.86, -0.82, -1.04, -0.6, -1.1, -0.3, -1.12], [0.4, -1.12, 0.66, -1.1, 0.88, -1.04, 1.1, -0.86]] : m === "happy" ? [[-0.96, -1.12, -0.8, -1.38, -0.46, -1.38, -0.26, -1.14], [0.32, -1.14, 0.5, -1.38, 0.82, -1.38, 0.98, -1.12]] : [[-0.98, -1.0, -0.8, -1.2, -0.46, -1.2, -0.24, -1.06], [0.32, -1.16, 0.5, -1.32, 0.84, -1.3, 1.02, -1.1]]) band(c, kette(p.slice(0, 2), [p.slice(2)], 12), 0.095, 0.055, false);
  if (m === "sad") {
    salat(c, t, false);
    const tr = c => { c.moveTo(-0.86, 0.12); c.bezierCurveTo(-0.7, 0.36, -0.66, 0.58, -0.86, 0.58); c.bezierCurveTo(-1.06, 0.58, -1.02, 0.36, -0.86, 0.12); };
    shape(c, tr, "#8fe0ff", INK, 0.05); shape(c, ell(-0.92, 0.42, 0.035, 0.055), "#fff", null);
  }
  if (m === "angry") {                                                               // Band spannt sich als Stirnfalte
    band(c, kette([-1.62, -0.92], [[-1.1, -0.86, -0.5, -0.66, 0.02, -0.5], [0.55, -0.66, 1.1, -0.86, 1.62, -0.92]], 12), 0.19, 0.06, false);
    for (const s of [-1, 1]) for (const [a, l] of [[-0.75, 0.24], [-0.2, 0.3], [0.35, 0.22]]) at(c, s * 1.62, -0.92, s > 0 ? a : PI - a, 1, () => { c.beginPath(); c.moveTo(0.2, 0); c.lineTo(0.2 + l, 0); strich(c, 0.17, "#fff"); strich(c, 0.09, INK); });
  }
  if (m === "happy") { if (!o.imSuper) note(c, 1.72, -0.75, 0.6, 0.2, true); if (!o.imSuper) note(c, -1.62, -0.62, 0.5, -0.25, false); }
}

// ---------- Super ----------
/** Spulzeichen: zwei gleiche Dreiecke, Mitte x/y, Richtung a */
const pfeile = (c, x, y, a, g, f, k = 6) => at(c, x, y, a, g, () => { for (const d of [-26, 26]) { const p = poly([[d - 25, -32], [d + 27, 0], [d - 25, 32]]); shape(c, p, f, INK, k / g * 2); shape(c, p, f, null); } });
/** Partykeller der Siebziger: Tapete mit Bögen, Anrichte, Radiorekorder, Lavalampe */
function keller(c, t) {
  c.fillStyle = lin(c, -300, FT, [[0, "#e9a94e"], [0.6, "#f8d083"], [1, "#ffe3a4"]]); c.fillRect(-300, -500, W + 600, FT + 500);
  for (let r = 0; r < 4; r++) for (let i = -1; i < 9; i++) { const x = i * 230 + (r % 2) * 115, y = -260 + r * 150; for (const [q, f] of [[112, "rgba(226,128,52,.30)"], [80, "rgba(255,236,184,.55)"], [50, "rgba(190,96,44,.26)"], [22, "rgba(255,240,196,.6)"]]) { c.beginPath(); c.arc(x, y + 60, q, PI, 0); c.closePath(); c.fillStyle = f; c.fill(); } }
  glow(c, 300, 60, 620, "255,246,205", 0.55); glow(c, 1500, 60, 460, "255,190,140", 0.5);
  // Anrichte
  const top = 226; c.fillStyle = "rgba(90,40,20,.25)"; c.fillRect(-300, top - 8, W + 600, 10);
  shape(c, box(-300, top, W + 600, FT - top + 20, 0), lin(c, top, FT, [[0, "#a8623a"], [1, "#7b4028"]]), "#4a2320", 6);
  shape(c, box(-300, top - 14, W + 600, 24, 6), "#c98350", "#4a2320", 6);
  for (let i = 0; i < 8; i++) { shape(c, box(-10 + i * 225, top + 24, 206, 90, 8), "#96542f", "#5c2d20", 4); shape(c, ell(93 + i * 225, top + 62, 9), "#f1c06a", "#4a2320", 4); }
  const dl = "#4a2320";
  // Radiorekorder: die Rückspultaste ist gedrückt
  at(c, 306, 31, 0, 0.85, () => {
    const griff = c => { c.moveTo(570, 40); c.lineTo(570, -4); c.lineTo(890, -4); c.lineTo(890, 40); };
    shape(c, griff, null, dl, 24); shape(c, griff, null, "#d9d3c4", 12);
    shape(c, box(470, 24, 520, 188, 22), lin(c, 24, 212, [[0, "#f6e7c6"], [1, "#d9b98a"]]), dl, 6); shape(c, box(470, 24, 520, 34, 17), "#d86a3a", dl, 6);
    for (const x of [548, 912]) { const p = 1 + Math.sin(t * 9) * 0.025; shape(c, ell(x, 138, 56), "#7d4b38", dl, 6); shape(c, ell(x, 138, 41 * p), "#a5674a", dl, 4); shape(c, ell(x, 138, 16 * p), "#f0c27e", dl, 4); }
    glow(c, 730, 134, 190, "255,226,90", 0.95); shape(c, box(626, 72, 208, 126, 18), "#5b2a20", dl, 6); shape(c, box(638, 84, 184, 102, 12), lin(c, 84, 186, [[0, "#fff6b8"], [1, "#ffc62e"]]), dl, 5);
    pfeile(c, 730, 135, PI, 1.18, "#e4372e", 6);
  });
  // Schallplatten
  ["#3f8f8a", "#e4572e", "#ffcf5a", "#7a4a8a", "#3f8f8a", "#d86a3a"].forEach((q, i) => at(c, 118 + i * 25, 212, 0.05 * (i > 4 ? -2 : 0), 1, () => shape(c, box(0, -112 + (i % 3) * 8, 22, 112 - (i % 3) * 8, 3), q, dl, 5)));
}
/** Laufrichtung auf dem Band: zwei gekerbte Spitzen */
const spitzen = (c, x, y, a, g) => at(c, x, y, a, g, () => { const p = d => poly([[d - 30, -31], [d + 30, 0], [d - 30, 31], [d - 14, 0]]); for (const d of [-27, 27]) shape(c, p(d), "#ffd23f", INK, 13); for (const d of [-27, 27]) shape(c, p(d), "#ffd23f", null); });
/** Rückweg: das Band rollt von Kais Spule, kehrt im Tor um und läuft im hohen Bogen zurück zu Nalas Schuh */
const KX = 1196, KY = 486, AX = KX + 92;                                             // Kai und seine rechte Augenspule
const PFAD = kette([AX + 82, 450], [[AX + 96, 560, 1440, 640, 1560, 628], [1700, 614, 1748, 590, 1704, 520], [1640, 420, 1580, 330, 1530, 190], [1450, -40, 1250, -128, 1080, -128], [780, -128, 560, 170, 484, 570]], 40);
const LAENGE = PFAD.reduce((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - PFAD[i - 1][0], p[1] - PFAD[i - 1][1]) : 0), a), []), GES = LAENGE.at(-1);
const auf = u => { const z = u * GES; let i = LAENGE.findIndex(l => l >= z); i = Math.max(1, i < 0 ? PFAD.length - 1 : i); const k = (z - LAENGE[i - 1]) / (LAENGE[i] - LAENGE[i - 1]), a = PFAD[i - 1], b = PFAD[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
/** Flaches Band: schmal an der Spule, breit im Bogen */
const breit = i => 9 + 14 * K.smooth((LAENGE[i] / GES - 0.1) / 0.24);
const flach = (d, a = 0, b = PFAD.length - 1) => { const l = [], r = []; for (let i = a; i <= b; i++) { const p = PFAD[Math.max(0, i - 1)], q = PFAD[Math.min(PFAD.length - 1, i + 1)], n = Math.hypot(q[0] - p[0], q[1] - p[1]), h = breit(i) + (d.call ? d(i) : d), vx = -(q[1] - p[1]) / n * h, vy = (q[0] - p[0]) / n * h; l.push([PFAD[i][0] + vx, PFAD[i][1] + vy]); r.unshift([PFAD[i][0] - vx, PFAD[i][1] - vy]); } return poly([...l, ...r]); };
/** Band mit Kontur und schmalem Glanz */
function streifen(c) {
  shape(c, flach(8), INK, null); shape(c, flach(3), "#ffe9bd", null); shape(c, flach(-1), "#7a3f20", null);
  c.beginPath(); for (let i = 0; i < PFAD.length; i++) { const p = PFAD[Math.max(0, i - 1)], q = PFAD[Math.min(PFAD.length - 1, i + 1)], n = Math.hypot(q[0] - p[0], q[1] - p[1]), h = -breit(i) * 0.5; c[i ? "lineTo" : "moveTo"](PFAD[i][0] - (q[1] - p[1]) / n * h, PFAD[i][1] + (q[0] - p[0]) / n * h); } strich(c, 4, "#c98a52");
}
const superbild = {
  zeit: 1, arena: "stadion", chars: ["nala", "idee"],                                // Kai steht rechts: zurück heißt nach links, wie auf der Taste
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),   // Figuren zeichnet der Aufbau groß
  hinten(c, s) {
    c.save(); c.globalCompositeOperation = "color"; c.fillStyle = "#2f8f95"; c.fillRect(-300, FT, W + 600, 600); c.restore();
    c.fillStyle = "rgba(190,255,240,.14)"; c.fillRect(-300, FT, W + 600, 600);
    keller(c, s.t);
  },
  vorn(c, s) {
    const t = s.t, jetzt = 0.745 + (t - 1) * 0.2;
    schatten(c, KX, 205, 0.32, 682); schatten(c, 270, 138, 0.32, 676); schatten(c, 1590, 90, 0.22, 656);
    // Kai kurbelt
    at(c, KX, KY, 0, 1, () => K.drawHead(c, "idee", 0, 0, 148, { dir: -1, mood: "happy", look: PI + 0.35, t, imSuper: true }));
    K.drawWornShoe(c, undefined, KX - 6, 662, 50, -1, "#22d3ee", 0, t);
    // Flaches Tonband, davor die Spule, von der es abrollt
    c.save(); c.globalAlpha = 0.45; shape(c, flach(i => 21 * K.smooth((i - 95) / 45), 95), "#fff3a8", null); c.restore();
    streifen(c);
    at(c, KX, KY, 0, -148, () => { c.translate(0, -0.12 - Math.abs(Math.sin(t * 6)) * 0.05); c.rotate(-0.13); spule(c, ...AUGEN[0], "happy", t * 5, 0.63, -0.35, -1); for (const a of [0.2, PI + 0.2]) { c.beginPath(); c.arc(...AUGEN[0], 0.585, a + t * 5, a + t * 5 + 1.2); strich(c, 0.055, "#ffe3b0"); } }, 148);
    for (const u of [0.38, 0.49, 0.9]) { const [x, y, a] = auf(u); spitzen(c, x, y, a, 1.1); }
    // Nachbilder des Balls: kleiner und blasser
    [[0.185, 26, 0.35], [0.135, 34, 0.55], [0.08, 43, 0.75]].forEach(([d, r, a]) => { const [x, y] = auf(jetzt - d); c.save(); c.globalAlpha = a; shape(c, ell(x, y, r + 5), "#fff", null); K.drawBall(c, "klassik", x, y, r, (t - d) * 9, a, null, { t }); c.restore(); });
    // Gegnerin: ihr eigener Schuss kommt zurück, der Schuh schwingt mit zurück
    at(c, 262, 530, -0.16, 1.1, () => {
      K.drawHead(c, "nala", 0, 0, 108, { dir: 1, mood: "sad", look: -0.9, t });
      c.save(); c.filter = "blur(5px)"; shape(c, ell(15, 46, 36, 18), "#8b583a", null); c.restore(); shape(c, ell(15, 46, 30, 13), "#8b583a", null); shape(c, ell(12, 58, 18, 24), "#6d1524", INK, 7); shape(c, ell(12, 71, 11, 8), "#ff7a86", null);
    });
    K.drawWornShoe(c, undefined, 410, 620, 54, 1, "#ff6b1a", -0.7 + (t - 1) * 0.7, t);
    // Der echte Ball saust leuchtend zurück
    const [bx, by, ba] = auf(jetzt); glow(c, bx, by, 190, "255,240,150", 1);
    at(c, bx, by, ba, 1, () => { for (const [y, l] of [[-50, 80], [50, 80]]) { c.beginPath(); c.moveTo(-52, y); c.lineTo(-52 - l, y); strich(c, 18, INK); strich(c, 10, "#fff"); } });
    shape(c, ell(bx, by, 67), "#fff", INK, 6); K.drawBall(c, "klassik", bx, by, 58, t * 9, 1, null, { t });
    // Bildstreifen wie bei einer alten Aufnahme
    for (const [y, h, a] of [[-92, 7, 0.3], [-78, 3, 0.4], [352, 4, 0.28], [366, 9, 0.2]]) { c.fillStyle = `rgba(255,255,245,${a})`; c.fillRect(-300, y + (t - 1) * 60, W + 600, h); }
  },
  ganzvorn(c) { inside(c, box(1622, 340, 250, 340, 0), () => streifen(c)); },            // im Tor vor dem Pfosten vorbei
};
export default { name: "Kassetten-Kai", satz: "Eine alte Musikkassette. Den Faden verliert er nie, nur manchmal das Band.", char: { skin: "#f4701c", hair: "#6b3a1f", acc: "#ff9a3c" }, stil, superName: "Zurückspulen", superSatz: "Der Ball fliegt seinen letzten Weg rückwärts, ganz genau so, wie er kam.", superFarbe: "#ffb52e", superbild };
