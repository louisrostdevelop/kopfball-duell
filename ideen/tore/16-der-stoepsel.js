// Der Stöpsel: Der Schütze zieht den Stöpsel, der Rasen dreht sich samt Linien in den Abfluss. Darunter liegt eine Badewanne.
import * as K from "../kit.js";
const { COL, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, inside, lin, linX, mix, poly, rohr, shape, smooth, strich } = K;
const L = 5, ROT = "#ee3a3f", ROTL = "#ff7d74", ROTD = "#a81a35", MESS = "#f2b33a", MESSL = "#ffe79a", MESSD = "#a8641c", PORZ = "#f4fbff", PORZD = "#a9d3e6", AQUA = "#6fd3df", GR1 = "#55cb68", GR2 = "#2c9a52";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); if (!o.ohneSchuh) drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08, r * 0.4, o.dir || 1, col, o.srot || 0, 1); };
/** Weltkoordinaten, für das rechte Tor gespiegelt: Das Tor des Treffers liegt immer bei x = 0 */
const buehne = (c, s, fn) => { c.save(); if (s.dir < 0) { c.translate(W, 0); c.scale(-1, 1); } c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
const ort = (s, x, y) => ({ x: s.dir > 0 ? x : W - x, y });
const AX = W / 2, AY = 536, FLACH = 0.35, RX = 120, TIEF = 62, PLOPP = 0.42, BODEN = 640, SCHLUCK = 1.15, RE = 432;

// ---------- Rasen als Strudel ----------
// Der Rasen ist eine runde Scheibe in Polarkoordinaten (Winkel w, Abstand q 0..1): Alles, was darauf liegt, dreht sich als glatter Bogen mit.
const YK = 354, X0 = -90, X1 = W + 60;
const radius = t => (RE + 630 * (1 - clamp((t - PLOPP) / 0.45, 0, 1)) ** 2.2) * (1 - smooth((t - SCHLUCK) / 0.17)), dreher = t => -0.12 + 4.4 * (t - 1.1) + 22 * Math.max(0, t - SCHLUCK) ** 1.6, zwirbel = t => 4.2 * smooth((t - PLOPP) / 0.5), schnecke = t => 0.3 * smooth((t - 0.56) / 0.3), senke = t => TIEF * smooth((t - PLOPP) / 0.2);
const ebene = (v, l, tief = 0) => [AX + Math.cos(v) * l, AY + Math.sin(v) * l * FLACH + tief];
function rasenort(w, q, t) { const R = radius(t); return ebene(w + dreher(t) + zwirbel(t) * (1 - q) ** 2.2, q * R * mix(1, 1 - schnecke(t) * clamp(w / TAU, 0, 1), smooth((q - 0.55) / 0.4)), senke(t) * (1 - q) ** 2); }
/** Zug in Scheibenkoordinaten von (w0,q0) nach (w1,q1) */
const bogen = (c, t, w0, q0, w1, q1, n = 24, neu = true) => { for (let i = 0; i <= n; i++) { const [x, y] = rasenort(mix(w0, w1, i / n), mix(q0, q1, i / n), t); neu && !i ? c.moveTo(x, y) : c.lineTo(x, y); } };
function scheibe(c, t) {
  const R = radius(t); if (R < RX * 1.15) return; const q0 = RX * 0.9 / R, e = schnecke(t), LANG = 1.5;
  c.save(); if (R * FLACH > 175) { c.beginPath(); c.rect(X0, YK, X1 - X0, 600); c.clip(); }
  // Schwanz: das lose Ende des Rasens, läuft spitz aus
  const schwanz = (f0, f1, d0 = 0, d1 = 1) => { const p = (f, d) => { const ro = R * (1 + 0.13 * f), ri = ro - e * R * (1 - f) ** 0.8; return ebene(-f * LANG + dreher(t), mix(ri, ro, d)); }; for (let i = 0; i <= 16; i++) { const [x, y] = p(mix(f0, f1, i / 16), d1); i ? c.lineTo(x, y) : c.moveTo(x, y); } for (let i = 16; i >= 0; i--) c.lineTo(...p(mix(f0, f1, i / 16), d0)); c.closePath(); };
  const flaeche = () => { c.beginPath(); bogen(c, t, 0, 1, TAU, 1, 80); c.closePath(); }, lage = (col, dick) => { flaeche(); if (dick) strich(c, dick, col); c.fillStyle = col; c.fill(); if (e > 0.02) { c.beginPath(); schwanz(-0.05, 1); if (dick) strich(c, dick, col); c.fillStyle = col; c.fill(); } };
  c.save(); c.translate(0, 15); lage(INK, 12); lage("#1a6644", 1); c.restore();
  lage(INK, 12); lage(GR1, 1.5);
  const n = 14; c.beginPath(); for (let i = 0; i < n; i += 2) { const a = i / n * TAU, b = (i + 1) / n * TAU; bogen(c, t, a, q0, a, 1); bogen(c, t, a, 1, b, 1, 6, false); bogen(c, t, b, 1, b, q0, 24, false); c.closePath(); } if (e > 0.02) { schwanz(0.3, 0.6); } c.fillStyle = GR2; c.fill();
  // Feldlinien: Auslinie, Mittelkreis, Mittellinie, zwei Strafräume
  c.beginPath(); bogen(c, t, 0, 0.93, TAU - 0.35, 0.93, 80); if (e > 0.02) for (let i = 0; i <= 12; i++) { const f = i / 12 * 0.8, P = ebene(-f * LANG + dreher(t), R * (1 + 0.13 * f) - R * mix(0.07, 0.035, i / 12)); i ? c.lineTo(...P) : c.moveTo(...P); } for (const w of [2.25, 5.35]) bogen(c, t, w, 0.54, w, 0.93);
  for (const w of [0.72, 3.8]) { bogen(c, t, w - 0.44, 0.93, w - 0.44, 0.66, 10); bogen(c, t, w - 0.44, 0.66, w + 0.44, 0.66, 14, false); bogen(c, t, w + 0.44, 0.66, w + 0.44, 0.93, 10, false); }
  strich(c, 8, "#fff");
  // Sog: zum Abfluss hin dunkel, darin helle Schlieren
  flaeche(); c.clip(); const [hx, hy] = [AX, AY + senke(t) * (1 - q0) ** 2]; c.save(); c.translate(hx, hy); c.scale(1, FLACH * 1.1); const g = c.createRadialGradient(0, 0, RX * 0.8, 0, 0, RX * 2.2); g.addColorStop(0, "rgba(3,26,40,.92)"); g.addColorStop(0.35, "rgba(4,46,50,.6)"); g.addColorStop(1, "rgba(4,50,46,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, RX * 2.2, 0, TAU); c.fill(); c.restore();
  c.beginPath(); for (let i = 0; i < 4; i++) { const w = i / 4 * TAU + 0.3; bogen(c, t, w, RX * 1.08 / R, w + 0.5, RX * (1.4 + (i % 2) * 0.15) / R, 14); } strich(c, 5, "rgba(190,246,232,.6)");
  c.beginPath(); bogen(c, t, 0, 0.54, TAU, 0.54, 60); strich(c, 8, "#fff");
  c.restore();
}
/** Offener Abfluss: Chromring, darin ein dunkler Trichter mit Wirbel */
function abfluss(c, t) {
  const y = AY + senke(t) * (1 - RX / Math.max(RX * 1.5, radius(t))) ** 2, r = f => ell(AX, y, RX * f, RX * FLACH * f), w0 = dreher(t) * 1.6;
  form(c, r(1.04), linX(c, AX - RX, AX + RX, [[0, "#7f93ab"], [0.35, "#f4fafd"], [0.7, "#b4c4d4"], [1, "#eef6fb"]]), null, L);
  form(c, r(0.88), "#0e4a5e", () => { for (const [f, d, col] of [[0.72, 7, "#0b3049"], [0.5, 13, "#081f36"], [0.28, 18, "#040d1e"]]) fleck(c, AX, y + d, RX * f, RX * FLACH * f, col);
    c.beginPath(); for (const o of [0, TAU / 3, TAU * 2 / 3]) for (let i = 0; i <= 16; i++) { const f = i / 16, l = RX * mix(0.84, 0.3, f), X = AX + Math.cos(w0 + o + f * 2.4) * l, Y = y + Math.sin(w0 + o + f * 2.4) * l * FLACH + f * 16; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } strich(c, 5, "rgba(150,236,240,.8)"); }, 5);
}
/** Vor dem Plopp: heiler Rasen, um den Stöpsel wölbt er sich und reißt */
const hub = t => smooth((t - 0.1) / 0.12), RANDY = t => AY - 8 - 26 * hub(t) - (t > 0.14 ? 3 * Math.sin(t * 46) : 0);
function wiese(c, t) {
  c.fillStyle = GR2; c.fillRect(X0, 331, X1 - X0, 500); c.fillStyle = "#3fb35c"; for (let i = 0; i < 20; i += 2) { const o = f => AX + (i - 10) * 104 * f; c.beginPath(); c.moveTo(o(0.86), 331); c.lineTo(o(0.86) + 90, 331); c.lineTo(o(1.06) + 110, 800); c.lineTo(o(1.06), 800); c.fill(); }
  c.beginPath(); zugum(c, [[60, 354], [W - 60, 354], [W - 6, 694], [6, 694]]); zugum(c, [[40, 410], [330, 410], [306, 620], [16, 620]]); zugum(c, [[W - 40, 410], [W - 330, 410], [W - 306, 620], [W - 16, 620]]); c.moveTo(AX, 354); c.lineTo(AX, 694); strich(c, 6, "#fff");
  const y = RANDY(t), h = hub(t), bx = 246 + 10 * h; fleck(c, AX + 6, AY + 34, bx + 26, 88, "rgba(6,60,44,.4)");
  form(c, q => { q.moveTo(AX - bx, AY + 20); q.bezierCurveTo(AX - bx + 4, AY - 12, AX - 186, y + 14, AX - 136, y); q.ellipse(AX, y, 136, 50, 0, Math.PI, TAU); q.bezierCurveTo(AX + 186, y + 14, AX + bx - 4, AY - 12, AX + bx, AY + 20); q.ellipse(AX, AY + 20, bx, 84, 0, 0, Math.PI); q.closePath(); }, lin(c, y - 40, AY + 104, [[0, "#7be07e"], [0.5, GR1], [1, "#2a8f50"]]), () => {
    c.fillStyle = "rgba(24,120,70,.38)"; for (let i = 0; i < 12; i += 2) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU; c.beginPath(); c.moveTo(AX + Math.cos(a) * 120, y + Math.sin(a) * 44); c.lineTo(AX + Math.cos(a) * 330, AY + 20 + Math.sin(a) * 120); c.lineTo(AX + Math.cos(b) * 330, AY + 20 + Math.sin(b) * 120); c.lineTo(AX + Math.cos(b) * 120, y + Math.sin(b) * 44); c.fill(); }
    c.beginPath(); c.ellipse(AX, mix(y, AY + 20, 0.5), 206, 70, 0, 0, TAU); strich(c, 9, "#fff");
    // Risse laufen vom Lochrand nach außen
    for (const [w, l, z] of [[0.25, 90, 8], [0.85, 74, -9], [1.45, 52, 7], [2.0, 66, -8], [2.65, 92, 9], [3.35, 60, -6], [-0.2, 56, 6]]) { const p = (d, q = 0) => [AX + Math.cos(w) * (128 + d) - Math.sin(w) * q, y + Math.sin(w) * (46 + d * 0.6) + Math.cos(w) * q * 0.7], e = l * mix(0.35, 1, h); c.beginPath(); zug(c, [p(-6, -9), p(e * 0.4, z - 5), p(e * 0.65, -z * 0.7 - 3), p(e, z * 0.6), p(e * 0.62, -z * 0.7 + 4), p(e * 0.38, z + 5), p(-6, 9)]); c.closePath(); c.fillStyle = "#4b2c22"; strich(c, 3, INK); c.fill(); }
  }, 6);
  // Loch: dunkle Erde
  form(c, ell(AX, y, 130, 46), "#6b3f2a", () => { fleck(c, AX, y + 9, 126, 44, "#2a1626"); }, 6);
}
const zug = (c, P) => P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), zugum = (c, P) => { zug(c, P); c.closePath(); };
/** Alles auf dem Wannenboden */
function grund(c, t) {
  if (t < PLOPP) { wiese(c, t); return; } const f = smooth((t - PLOPP) / 0.05), a = c.globalAlpha;
  fleck(c, AX, AY + 26, Math.min(RE, radius(t)) * 1.16 + 20, Math.min(RE, radius(t)) * FLACH * 1.16 + 8, "rgba(6,84,112,.26)"); scheibe(c, t); abfluss(c, t);
  if (f < 1) { c.globalAlpha = a * (1 - f); wiese(c, PLOPP); c.globalAlpha = a; }
}
/** Stöpsel mit Griffring, Mitte der Unterseite bei 0,0 */
function stoepsel(c, zug = 0) {
  at(c, 0, -108, zug, 1, () => { c.beginPath(); c.ellipse(0, -24, 25, 29, 0, 0, TAU); strich(c, 21, INK); strich(c, 11, "#dfe9f2"); });
  const p = q => { q.moveTo(-88, -4); q.lineTo(-106, -56); q.lineTo(106, -56); q.lineTo(88, -4); q.quadraticCurveTo(0, 20, -88, -4); }, haut = [[0, ROTL], [0.25, ROT], [0.7, ROT], [1, ROTD]];
  form(c, p, linX(c, -110, 110, haut), () => { fleck(c, 0, -50, 140, 14, ROTD); fleck(c, 20, 12, 100, 14, ROTD); c.beginPath(); c.moveTo(-100, -24); c.quadraticCurveTo(0, -6, 100, -24); strich(c, 5, ROTD); }, 6);
  form(c, q => { q.moveTo(-112, -84); q.bezierCurveTo(-90, -122, 90, -122, 112, -84); q.closePath(); }, ROTL, () => { fleck(c, 30, -80, 110, 18, ROT); fleck(c, -36, -103, 34, 6, "#ffc3ba", -0.12); }, 6);
  form(c, box(-140, -86, 280, 34, 17), linX(c, -140, 140, haut), () => { fleck(c, 0, -52, 150, 9, ROTD); fleck(c, -70, -78, 44, 4, "#ffc3ba"); }, 6);
}
const perlen = (c, x0, y0, x1, y1, hang) => { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0 + hang) / 17)); for (let i = 0; i <= n; i++) { const f = i / n; form(c, ell(mix(x0, x1, f), mix(y0, y1, f) + Math.sin(f * Math.PI) * hang, 9.5), "#dfe9f2", () => fleck(c, mix(x0, x1, f) + 3, mix(y0, y1, f) + Math.sin(f * Math.PI) * hang + 4, 6, 5, "#8ba0b8"), 3.5); } };

// ---------- Wanne ----------
function wanne(c, h) {
  const yo = mix(345, 262, h), rand = d => q => { q.moveTo(-40, yo - 120 * h + d); q.bezierCurveTo(70, yo - 90 * h + d, 150, yo + d, 380, yo + d); q.lineTo(W - 420, yo + d); q.bezierCurveTo(W - 190, yo + d, W - 90, yo - 60 * h + d, W + 40, yo - 86 * h + d); };
  c.beginPath(); rand(0)(c); c.lineTo(W + 60, 800); c.lineTo(-60, 800); c.closePath(); c.fillStyle = lin(c, yo, 760, [[0, "#0d7f9f"], [0.2, "#1a9ab6"], [0.36, "#35b7cb"], [0.62, "#52cbd8"], [1, "#2aa5bf"]]); c.fill();
  // Kehle zwischen Wand und Boden, Glanz
  c.beginPath(); c.moveTo(-40, 470); c.bezierCurveTo(120, 402, 300, 392, 500, 392); c.lineTo(W - 500, 392); c.bezierCurveTo(W - 260, 392, W - 120, 410, W + 40, 460); strich(c, 14, "rgba(190,246,250,.4)");
  for (const [x, y, w] of [[330, 470, 120], [1330, 440, 170], [1500, 474, 60], [1120, 690, 150], [470, 700, 90]]) { c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + 7, x + w / 2, y); strich(c, 10, "rgba(215,252,255,.55)"); }
  // Wulst
  c.beginPath(); rand(0)(c); strich(c, 64 * h + 10, INK); strich(c, 64 * h, PORZ);
  c.beginPath(); rand(19 * h)(c); strich(c, 24 * h, PORZD); c.beginPath(); rand(6 * h)(c); strich(c, 14 * h, "#dbeff8"); c.beginPath(); rand(-17 * h)(c); strich(c, 9 * h, "#fff");
}
/** Hahn: Fuß bei 0,0, Auslauf bei (-300, -150) */
function hahn(c, t) {
  const bogen = q => { q.moveTo(0, -20); q.lineTo(0, -190); q.bezierCurveTo(0, -345, -285, -345, -292, -196); };
  c.beginPath(); bogen(c); strich(c, 72, INK); strich(c, 61, MESSD); c.save(); c.translate(-6, -3); c.beginPath(); bogen(c); strich(c, 46, MESS); c.translate(-7, -5); c.beginPath(); bogen(c); strich(c, 13, MESSL); c.restore();
  form(c, box(-47, -100, 94, 30, 12), MESS, () => { fleck(c, 0, -72, 50, 9, MESSD); fleck(c, -14, -94, 22, 5, MESSL); }); form(c, box(-60, -36, 120, 60, 14), MESS, () => { fleck(c, 0, 10, 66, 22, MESSD); fleck(c, -20, -28, 26, 5, MESSL); });
  form(c, box(-337, -214, 92, 40, 12), MESS, () => { fleck(c, -291, -176, 52, 11, MESSD); fleck(c, -308, -204, 20, 6, MESSL); });
  // Drehgriff auf der Säule
  at(c, 0, -142, 0.2, 1, () => { for (const w of [0, Math.PI / 2]) at(c, 0, 0, w, 1, () => form(c, box(-58, -13, 116, 26, 13), "#fff", () => fleck(c, 0, 12, 60, 8, PORZD), 4.5)); form(c, ell(0, 0, 18), "#ff5a4f", () => fleck(c, -5, -6, 6, 4, "rgba(255,255,255,.8)"), 4); });
  // letzter grüner Tropfen
  const z = 1 + Math.sin(t * 9) * 0.05; at(c, -291, -172, 0, 1.25, () => form(c, q => { q.moveTo(-10, -2); q.bezierCurveTo(-8, 18, -26, 28, -26, 48); q.bezierCurveTo(-26, 82, 26, 82, 26, 48); q.bezierCurveTo(26, 28, 8, 18, 10, -2); q.closePath(); }, GR1, () => { fleck(c, 8, 68, 24, 12, GR2); fleck(c, -10, 44, 5, 11, "#c9ffc6", 0.2); }, 4.5), 1.25 * z);
}

// ---------- Badegäste ----------
const BL = [[-150, -30, 40], [150, -32, 42], [-104, -66, 48], [106, -64, 46], [-58, -44, 58], [60, -44, 58], [0, -36, 62]];
/** Schaumsaum: läuft flach auf dem Wannenboden aus, x-Halbbreite b */
const saum = (b, n = 15) => Array.from({ length: n }, (_, i) => { const f = i / (n - 1) * 2 - 1; return [f * b, 6 - 5 * (1 - f * f), mix(34, 13, Math.abs(f) ** 1.5) + (i % 2) * 5]; });
function schaum(c, l, k, t) {
  c.beginPath(); for (const [x, y, r] of l) { const R = r * k; c.moveTo(x * k + R, y * k); c.ellipse(x * k, y * k, R, R * (r < 41 && l.length > 9 ? 0.72 : 1), 0, 0, TAU); } strich(c, 11, INK); c.fillStyle = "#fff"; c.fill();
  c.save(); c.clip(); for (const [x, y, r] of l) { c.beginPath(); c.arc(x * k, y * k, r * k * 0.78, 0.35, 1.75); strich(c, 7, "#a9dbe9"); } if (l.length < 9) fleck(c, 0, 34 * k, 230 * k, 34 * k, "#8fcfe2"); c.restore();
}
function blase(c, x, y, r) { shape(c, ell(x, y, r), "rgba(190,240,255,.55)", INK, 3.5); c.beginPath(); c.arc(x, y, r * 0.62, 3.5, 4.6); strich(c, r * 0.2, "#fff"); }
function haube(c, r) { // Duschhaube, unter der sich die zwei Haarknoten abzeichnen, Kopfmitte bei 0,0
  const teile = [[-0.76, -0.98, 0.62, 0.6], [0.76, -0.98, 0.62, 0.6], [0, -0.86, 0.96, 0.66]], alle = d => { c.beginPath(); for (const [x, y, a, b] of teile) { c.moveTo((x + a) * r + d, y * r); c.ellipse(x * r, y * r, a * r + d, b * r + d, 0, 0, TAU); } };
  const saum = f => [mix(-1.2, 1.2, f) * r, (-0.72 - Math.sin(f * Math.PI) * 0.36) * r];
  c.save(); c.beginPath(); c.moveTo(-3 * r, -4 * r); c.lineTo(3 * r, -4 * r); c.lineTo(3 * r, -0.72 * r); for (let i = 12; i >= 0; i--) c.lineTo(...saum(i / 12)); c.lineTo(-3 * r, -0.72 * r); c.closePath(); c.clip();
  alle(6); c.fillStyle = INK; c.fill(); alle(0.5); c.fillStyle = "#ff9fc0"; c.fill(); c.clip();
  for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 0.76 * r, -0.98 * r, 0.5 * r, s < 0 ? -0.9 : 2.2, s < 0 ? 1.0 : 4.1); strich(c, 6, "#e26c97"); fleck(c, s * 0.86 * r, -1.42 * r, r * 0.2, r * 0.07, "#ffd9e6", s * 0.3); }
  for (const [x, y] of [[-1.0, -1.2], [-0.62, -0.86], [-0.24, -1.2], [0.22, -1.02], [0.6, -1.28], [1.02, -0.98], [-1.1, -0.74]]) fleck(c, x * r, y * r, r * 0.11, r * 0.11, "#fff"); c.restore();
  for (let i = 0; i <= 10; i++) { const [x, y] = saum(i / 10); form(c, ell(x, y, r * 0.15, r * 0.115), "#ffd0df", null, 3.5); }
}
function ente(c, col, t) { // schaut nach +x
  const p = q => { q.moveTo(-64, -46); q.quadraticCurveTo(-50, -30, -34, -36); q.bezierCurveTo(-20, -44, -10, -46, 2, -52); q.lineTo(44, -50); q.bezierCurveTo(66, -34, 58, 4, 16, 6); q.lineTo(-20, 6); q.bezierCurveTo(-56, 4, -70, -20, -64, -46); };
  form(c, p, "#ffd83b", () => { fleck(c, -4, 6, 70, 17, "#e79a1c"); fleck(c, -30, -26, 16, 5, "#fff3a6", 0.2); }, L); shape(c, q => { q.moveTo(-26, -24); q.quadraticCurveTo(-2, -34, 16, -20); q.quadraticCurveTo(0, 0, -26, -24); }, "#f5b526", INK, 4);
  form(c, ell(24, -78, 33, 31), "#ffd83b", () => { fleck(c, 24, -54, 34, 9, "#e79a1c"); fleck(c, 14, -98, 13, 6, "#fff3a6", -0.3); }, L);
  form(c, q => { q.moveTo(50, -84); q.quadraticCurveTo(80, -88, 82, -76); q.quadraticCurveTo(74, -62, 50, -66); q.closePath(); }, "#ff7a2b", null, 4); fleck(c, 34, -86, 6, 7.5, INK); fleck(c, 36, -89, 2.2, 2.6, "#fff");
  // Fanschal
  const w = Math.sin(t * 8) * 4; form(c, poly([[-2, -46], [-46, -56 + w], [-50, -34 + w], [-4, -32]]), "#fff", () => { c.fillStyle = col; for (const x of [-46, -20]) c.fillRect(x, -70, 13, 60); }, 4); form(c, box(-8, -57, 60, 22, 10), "#fff", () => { c.fillStyle = col; for (const x of [-8, 18, 44]) c.fillRect(x, -60, 13, 30); }, 4);
}

export default {
  name: "Der Stöpsel", satz: "Der Schütze zieht den Stöpsel, und der ganze Rasen läuft gurgelnd ab.",
  momente: [0.34, 0.66, 1.1],
  szene: {
    dur: K.ENDE, still: 1.1, hoch: 400, ball: true, react: { opp: ["stWeg", 0], me: ["stWeg", 0] }, reaktionen: { stWeg: () => ({ dy: -9000, feet: true }) },
    back(c, s, a) {
      const t = s.t, h = back((t - 0.6) / 0.24), al = aus(s, 0.16);
      buehne(c, s, () => {
        c.globalAlpha = al * clamp(t / 0.06, 0, 1);
        const hk = back((t - 0.84) / 0.22); if (t > 0.84) { c.save(); c.beginPath(); c.rect(-100, -600, W + 200, 900); c.clip(); at(c, 1418, 246 + (1 - hk) * 420, 0, 0.98, () => hahn(c, t)); c.restore(); }
        if (t > PLOPP) wanne(c, clamp(h, 0, 1.1));
        grund(c, t);
      });
    },
    front(c, s, a) {
      const t = s.t, colG = [COL.p1, COL.p2][1 - s.i], g = Math.min(1.25, Math.max(1.12, s.gr)), k = t - PLOPP, x0 = i => (s.dir > 0 ? s.pos[i] : W - s.pos[i]);
      einmal(s, "plopp", PLOPP, () => { a.shake(20); });
      buehne(c, s, () => {
        c.globalAlpha = aus(s, 0.16);
        // Boden vorn noch einmal, damit die Bodenringe der Spieler verschwinden
        c.save(); c.beginPath(); c.rect(135, 600, W - 270, 260); c.clip(); if (t > PLOPP) wanne(c, clamp(back((t - 0.6) / 0.24), 0, 1.1)); grund(c, t); c.restore();
        // Ente, Ball und Eckfahne kreisen im Strudel
        const teile = [], RUELPS = 1.32, auf_ = (v, l) => ebene(v, l, senke(t) * (1 - Math.min(1, l / RE)) ** 2), fahne = () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -118); }, 9, "#fff"); form(c, poly([[2, -120], [76, -95], [2, -66]]), s.col, () => fleck(c, 24, -70, 50, 9, "rgba(0,0,40,.25)"), 4.5); };
        const HY = AY + TIEF * 0.52, sog = smooth((t - SCHLUCK) / 0.13);
        // Die Eckfahne kippt am Trichterrand, geht unter und wird in einer grünen Blase wieder ausgerülpst
        if (k > 0.02 && t < SCHLUCK + 0.14) { const [x, y] = auf_(-1.0 + 1.8 * (t - 1.1), mix(mix(380, 215, smooth((t - 0.5) / 0.55)), 20, sog)); teile.push([y - 4, () => { c.save(); c.beginPath(); c.rect(x - 220, y - 400, 440, 404 + 200 * (1 - sog)); c.clip(); at(c, x, y + sog * 130, mix(0.1, 0.62, smooth((t - 0.5) / 0.5)) + Math.sin(t * 16) * 0.05, g, fahne); c.restore(); }]); }
        if (t >= RUELPS) { const v = clamp((t - RUELPS) / 0.2, 0, 1); teile.push([HY, () => { const R = 92 * back(v), by = HY - 30 - 190 * eo(v); form(c, ell(AX, by, R, R * (1 + 0.1 * Math.sin(t * 40))), "rgba(150,236,170,.8)", () => { fleck(c, AX - R * 0.42, by - R * 0.45, R * 0.18, R * 0.3, "#fff", 0.6); at(c, AX, by + R * 0.7, 0, R / 92, () => { for (const [d, h] of [[-20, 74], [14, 104], [36, 62]]) shape(c, q => { q.moveTo(d * 0.4 - 9, 0); q.quadraticCurveTo(d * 0.4 - 6, -h * 0.6, d, -h); q.quadraticCurveTo(d * 0.4 + 10, -h * 0.5, d * 0.4 + 9, 0); q.closePath(); }, GR2, INK, 4); }); }, 5.5); for (const [dx, dy, r] of [[-92, 60, 13], [84, 84, 18], [20, 132, 11]]) blase(c, AX + dx * v, by + dy, r * v); }]); }
        // Die Ente reitet auf dem Rasen im Kreis, bleibt am Ende in der Wanne
        if (t > 0.7) { const [x, y] = auf_(-2.42 + (t - 1.1) * 4.4, 352), e = back((t - 0.7) / 0.16); teile.push([y, () => { fleck(c, x, y + 8, 74 * e, 13, "rgba(4,60,54,.42)"); at(c, x, y + Math.sin(t * 12) * 3, Math.sin(t * 10) * 0.07, 1.2 * e, () => ente(c, s.col, t)); }]); }
        { const [x, y] = auf_(2.3 + (t - 1.1) * 4.4, mix(440, 362, smooth((t - 0.5) / 0.4))), an = clamp(t / 0.16, 0, 1), rh = [200, BODEN - 34], bx = t < PLOPP ? mix(90, rh[0], eo(an)) : mix(rh[0], x, smooth(k / 0.16)), by = t < PLOPP ? mix(500, rh[1], an) - Math.sin(an * Math.PI) * 50 : mix(rh[1], y - 32, smooth(k / 0.16)) - Math.sin(clamp(k / 0.2, 0, 1) * Math.PI) * 24; teile.push([y, () => at(c, bx, by, 0, g, () => { fleck(c, 0, 32, 36, 9, "rgba(0,40,40,.45)"); drawBall(c, s.skin, 0, 0, 38, t < 1 ? t * 9 : 9); const q = back((t - 0.9) / 0.14); if (t > 0.9) at(c, 0, -(1 - q) * 40, -0.12, 1.1, () => { form(c, r => { r.moveTo(-37, -5); r.bezierCurveTo(-40, -52, 40, -52, 37, -5); r.quadraticCurveTo(0, -17, -37, -5); }, "#ff7a2b", () => { c.beginPath(); for (const e of [-15, 0, 15]) { c.moveTo(e * 1.5, -6); c.quadraticCurveTo(e * 1.2, -34, e * 0.2, -46); } strich(c, 5, "#ffc08a"); }, 4.5); }); })]); }
        teile.sort((p, q) => p[0] - q[0]).forEach(p => p[1]());
        // Umrandete Tropfen spritzen beim Plopp aus dem Loch
        if (k > 0 && k < 0.42) for (const [vx, vy, r] of [[-330, -900, 15], [-170, -1120, 20], [40, -980, 13], [230, -1080, 18], [390, -820, 14], [-60, -700, 11]]) { const x = AX + vx * k, y = HY - 10 + vy * k + 2500 * k * k; if (y < HY + 20) at(c, x, y, Math.atan2(vx, -(vy + 5000 * k)) , 1, () => form(c, q => { q.moveTo(0, -r * 1.9); q.bezierCurveTo(r * 0.3, -r * 0.9, r, -r * 0.6, r, r * 0.1); q.bezierCurveTo(r, r * 1.3, -r, r * 1.3, -r, r * 0.1); q.bezierCurveTo(-r, -r * 0.6, -r * 0.3, -r * 0.9, 0, -r * 1.9); }, "#8ee6f0", () => fleck(c, -r * 0.35, 0, r * 0.22, r * 0.36, "#fff", 0.3), 4)); }

        // Stöpsel: sitzt, wackelt, fliegt aufrecht an der gespannten Kette hinter dem Schützen her, landet
        const HX = 352, STAND = BODEN + 26, zerr = smooth((t - 0.12) / 0.1) * (k < 0 ? 1 : 0), f = clamp(k / 0.38, 0, 1), px = mix(AX, HX, f), py = mix(RANDY(Math.min(t, PLOPP)) + 30, STAND, f) - Math.sin(f * Math.PI) * 205 - zerr * (12 + 6 * Math.abs(Math.sin(t * 40))), pr = zerr * Math.sin(t * 46) * 0.05 - Math.sin(f * Math.PI) * 0.3, pl = Math.sin(clamp((k - 0.38) / 0.14, 0, 1) * Math.PI) * 0.16;
        // Schütze: zerrt, purzelt mit der Kette rückwärts, hüpft auf den Stöpsel
        const xs = mix(x0(s.i), 500, smooth(t / 0.14)) - 40 * smooth(t / 0.14), zieh = eo(k / 0.26), auf = clamp((k - 0.36) / 0.18, 0, 1), sx = mix(mix(xs - zerr * 16, 212, zieh), HX, smooth(auf)), sy = mix(BODEN - Math.sin(clamp(k / 0.26, 0, 1) * Math.PI) * 60, STAND - 110 * g + 20 * pl, smooth(auf)) - Math.sin(auf * Math.PI) * 120, sr = zerr * -0.34 - (k > 0 ? Math.sin(clamp(k / 0.36, 0, 1) * Math.PI) * 0.3 : 0);
        const dx = 0, dy = -56, griffw = clamp(-0.2 - pr, -1.2, 0) - (k > 0 && f < 1 ? 0.9 : zerr * 0.8);
        if (f < 1) {
          if (k > 0) fleck(c, px, BODEN + 24, 120 * g * (0.6 + 0.4 * f), 14, "rgba(4,50,60,.3)");
          c.save(); if (k < 0) { c.beginPath(); c.rect(-100, -500, W + 200, RANDY(t) + 500); c.ellipse(AX, RANDY(t), 127, 43, 0, 0, TAU); c.clip(); }
          at(c, px, py, 0, (k < 0 ? 1.06 : g * 0.94), () => { c.translate(dx, dy); c.rotate(pr); c.translate(-dx, -dy); stoepsel(c, griffw); }); c.restore();
        } else { fleck(c, HX - 20, STAND + 4, 178 * g, 24, "rgba(4,60,84,.45)"); at(c, HX, STAND, 0, g * (1 + pl) * 0.98, () => stoepsel(c, -1.2), g * (1 - pl) * 0.98); const e = clamp(back((k - 0.4) / 0.14), 0.01, 1.2); at(c, HX, STAND + 8, 0, e, () => schaum(c, saum(176, 13), 0.86, t)); }
        // Kugelkette: gespannt vom Griff zum Mund, am Ende liegt sie locker über den Rand
        if (auf < 0.5) { const G0 = k < 0 ? 1.06 : g * 0.94, wi = pr + griffw, gx = px + (Math.sin(pr) * 52 + Math.sin(wi) * 50) * G0, gy = py - 56 * G0 - (Math.cos(pr) * 52 + Math.cos(wi) * 50) * G0, m = [sx + Math.cos(sr) * 30 * g + Math.sin(-sr) * -30 * g, sy - 34 * g + Math.sin(sr) * 30 * g]; perlen(c, m[0], m[1], gx, gy, t < 0.12 ? 26 : 0); }
        else { const e = eo((auf - 0.5) / 0.5); perlen(c, HX - 92 * g, STAND - 104 * g, HX - 168 * g, STAND - 60 * g, 8); perlen(c, HX - 168 * g, STAND - 60 * g, mix(HX - 170, HX - 214, e), STAND + 4, 10); }
        fleck(c, sx, BODEN + 4, k > 0 ? 0 : 56 * g, 8, "rgba(0,0,30,.25)");
        at(c, sx, sy, sr, g * mix(1, 1.12, auf), () => figur(c, s.ch, s.col, 55, { dir: 1, mood: k < 0.1 ? "angry" : "happy", look: 0, srot: zerr * -0.4, t }));

        // Gegner: kreiselt ein Stück mit, landet im Schaum
        const gx0 = x0(1 - s.i), q = clamp(k / 0.44, 0, 1), GX = 1444, gx = mix(mix(gx0, 1204, smooth(t / 0.16)), GX, smooth(q) ** 2.5), sch = back((t - 0.8) / 0.22), gy = BODEN - Math.sin(q * Math.PI) * 60 - 88 * g * clamp(sch, 0, 1), R = 55;
        if (t < 0.8) fleck(c, gx, BODEN + 4, 56 * g, 8, "rgba(0,0,30,.25)");
        at(c, gx, gy, 0, g * mix(1, 1.14, clamp(sch, 0, 1)), () => { c.translate(0, -R); if (q < 1) c.rotate(smooth(q) * TAU); c.translate(0, R);
          figur(c, s.gegner, colG, R, { dir: -1, mood: k > 0 && t < 0.86 ? "sad" : t > 1.3 ? "happy" : "", look: t > 0.86 ? -2.3 : Math.PI, t, ohneSchuh: t > 0.9 });
          if (t > 0.88) { at(c, 0, -R - (1 - back((t - 0.88) / 0.14)) * 60, 0, 1, () => haube(c, R)); }
          if (t > 0.92) at(c, -7, -5, 0, back((t - 0.92) / 0.14), () => schaum(c, [[-20, -3, 11], [20, -3, 11], [-9, 6, 13], [9, 6, 13], [0, 17, 11]], 1, t));
        });
        if (t > 0.8) { const e = clamp(sch, 0.01, 1.2) * g; fleck(c, GX, BODEN + 40, 190 * e, 22, "rgba(4,60,84,.4)"); at(c, GX, BODEN + 26, 0, 1, () => { schaum(c, [...BL.map(([x, y, r], i) => [x * 0.86, y + Math.sin(t * 7 + i) * 2, r]), ...saum(200)], e * 0.8, t); });
          for (const [dx, y, r, p] of [[-196, -226, 18, 0], [138, -176, 13, 1], [118, -240, 20, 2], [-160, -262, 11, 3]]) blase(c, GX + dx + Math.sin(t * 5 + p) * 6, BODEN + y - (t - 0.8) * 50, r * clamp(sch, 0, 1)); }
        // Zugstriche beim Plopp
        if (k > 0 && k < 0.16) { const e = k / 0.16; c.beginPath(); for (let i = 0; i < 9; i++) { const w = Math.PI + (i + 0.5) / 9 * Math.PI; c.moveTo(AX + Math.cos(w) * (120 + 110 * e), AY + Math.sin(w) * (60 + 120 * e)); c.lineTo(AX + Math.cos(w) * (170 + 130 * e), AY + Math.sin(w) * (100 + 150 * e)); } strich(c, 15, INK); strich(c, 7, "#fff"); }
      });
    },
  },
};
