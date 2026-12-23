// Käsemond: Der Mond ist aus Käse. Mäuse im Raumanzug sitzen in Löchern und auf den Hügeln, sehen dem Ball nach und
// schweben beim Tor in Zeitlupe hoch, eine Käsereibe hebt als Rakete ab. Reine Zeichnung, Vertrag wie arena-welten.js:
//   bg, mid, lite, obs, air. Die Mäuse ändern sich beim Tor und fehlen deshalb im ruhenden Hintergrund der Grafik „Schnell“.
import { W, W0, G, COL } from "../../content/config.js";
import { INK, TAU, shade } from "./paint.js";
import { blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu, tile } from "./layers.js";

const FT = 330, JUBEL = 3.4;                        // hintere Feldkante; so lange feiert die Kulisse (wie arena-plus.js)
const L = "#4b2352", TEAM = [COL.p1, COL.p2];       // Kontur der Kulisse; Teamfarben
const LICHT = "rgba(196,232,255,.9)";               // Erdlicht auf Kanten
let M = W / 2;                                      // Feldmitte; folgt der Feldgröße (frisch)
const frisch = () => { M = W / 2; };
const wx = x => M + x * W / W0;                     // Abstand zur Mitte bei normaler Feldbreite → Ort jetzt
const oval = (b, x, y, rx, ry, col, rot = 0) => { b.fillStyle = col; b.beginPath(); b.ellipse(x, y, rx, ry, rot, 0, TAU); b.fill(); };
const linie = (b, pts, col, lw) => { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); pts.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.stroke(); };
/** Sprung bei wenig Schwerkraft: 0 → 1 → 0 über u = 0..1 */
const bogen = u => { const k = clamp(u, 0, 1); return 4 * k * (1 - k); };

// ---------- Käse ----------
/** Käseloch: dunkler Innenschatten oben, heller Rand unten; c = [tief, innen, Rand]; tief über 0.4: Loch im Boden, schräg von oben */
const TIEF = ["#5d2a55", "#a8583f", "#fff3bd"];
function loch(b, x, y, rx, ry, c = TIEF, tief = 0.26) {
  oval(b, x, y + ry * 0.07, rx * 1.09, ry * 1.12, c[2]);
  const p = ell(x, y, rx, ry); shape(b, p, c[1], null);
  inside(b, p, () => { oval(b, x + rx * 0.1, y - ry * tief, rx * 1.02, ry * 0.96, c[0]); if (tief > 0.4) oval(b, x + rx * 0.14, y - ry * 0.95, rx, ry * 0.95, "rgba(52,20,84,.42)"); });
}
const GOLD = { top: "#ffe88f", vorn: "#f8c765", seite: "#d9843f", rinde: "#d8434a", line: L, lw: 5, loch: ["#8a4149", "#cf7d43", "#ffe9a0"], licht: LICHT };
const FERN = { top: "#dd92ae", vorn: "#c67da9", seite: "#b56da3", rinde: "#b5639d", line: "#a35c9c", lw: 3, loch: ["#b46fa3", "#bd76a6", "#d08bb0"], licht: "rgba(226,214,255,.55)" };
/** Käseecke: Schnittfläche vorn, Dreieck oben, Rinde an der hohen Seite; holes: [u, v, r] im Anteil der Schnittfläche */
function ecke(b, x, y, w, h, d, P, holes) {
  const X = u => x + d * u * w, a = [X(-0.5), y - h * 0.46], e = [X(0.5), y - h * 0.6], s = [X(0.33), y - h], f = poly([a, e, [X(0.5), y + 40], [X(-0.5), y + 40]]);
  shape(b, f, lin(b, y - h * 0.6, y, [[0, P.vorn], [1, P.seite]]), P.line, P.lw);
  inside(b, f, () => { for (const [u, v, r] of holes) loch(b, X(u - 0.5), y - h * 0.5 * (1 - v), r * 1.08, r, P.loch); b.fillStyle = P.rinde; b.fillRect(Math.min(X(0.455), X(0.52)), y - h, Math.abs(w * 0.065), h + 50); });
  shape(b, poly([a, e, s]), P.top, P.line, P.lw); shape(b, poly([e, s, [X(0.285), y - h * 0.965], [X(0.44), y - h * 0.592]]), P.rinde, P.line, P.lw);
  linie(b, [[a[0] + d * 26, a[1] - h * 0.03], [X(0.24), y - h * 0.905]], P.licht, P.lw * 0.9);
}
/** Angeschnittener Laib mit roter Rinde */
function laib(b, x, y) {
  const r = 164, p = c => { c.moveTo(x - r, y); c.lineTo(x - r, y + 130); c.lineTo(x + r, y + 130); c.lineTo(x + r, y); c.closePath(); };
  shape(b, p, linX(b, x - r, x + r, [[0, "#c23a4d"], [0.75, "#e2524c"], [1, "#a53252"]]), L, 5); b.fillStyle = LICHT; b.fillRect(x + r - 16, y + 24, 5, 80);
  shape(b, ell(x, y, r, 38), GOLD.top, L, 5);
  shape(b, poly([[x - 4, y], [x - 104, y + 30], [x - 104, y + 140], [x - 4, y + 140]]), GOLD.vorn, L, 5); shape(b, poly([[x - 4, y], [x + 60, y + 35], [x + 60, y + 140], [x - 4, y + 140]]), GOLD.seite, L, 5);
  for (const [dx, dy, q] of [[-74, 56, 13], [-32, 38, 12], [34, 58, 10]]) loch(b, x + dx, y + dy, q, q, GOLD.loch);
  for (const [dx, dy, q] of [[-86, -10, 20], [74, -16, 24], [118, 7, 17]]) loch(b, x + dx, y + dy, q, q * 0.36, GOLD.loch);
  b.strokeStyle = LICHT; b.lineWidth = 4; b.beginPath(); b.ellipse(x, y + 3, r - 8, 33, 0, -1.25, -0.12); b.stroke();
}

// ---------- Mäuse ----------
// Abstand zur Mitte, Größe, im Loch, Fell, Ohren (Breite, Höhe), Besonderheit
const FELL = { grau: ["#8f86a8", "#b7afca"], braun: ["#a8714f", "#dcae86"], weiss: ["#e6dfee", "#ffffff"] };
const MAEUSE = [
  { x: -790, k: 0.9, loch: true, fell: "braun", ohr: [19, 21] }, { x: -640, k: 1.02, fell: "grau", ohr: [23, 24] }, { x: -470, k: 0.94, loch: true, fell: "weiss", ohr: [16, 22] },
  { x: -395, k: 0.84, fell: "braun", ohr: [21, 19], nascht: true }, { x: -150, k: 0.88, loch: true, fell: "grau", ohr: [22, 20] }, { x: 150, k: 0.88, loch: true, fell: "weiss", ohr: [21, 21] },
  { x: 305, k: 0.86, fell: "grau", ohr: [17, 23] }, { x: 470, k: 0.94, loch: true, fell: "braun", ohr: [23, 21] }, { x: 640, k: 1.02, fell: "weiss", ohr: [22, 24] }, { x: 790, k: 0.9, loch: true, fell: "grau", ohr: [19, 20] },
];
const huegel = x => { const u = (x - M) * W0 / W; return FT - 122 - Math.cos((Math.abs(u) - 150) / 320 * TAU) * 18 + Math.sin(u * 0.009) * 4; };
const LOCH_Y = FT - 66, SOHLE = 106;                // Mitte der großen Löcher; Kopfmitte bis Sohle
const kaesestueck = b => { shape(b, poly([[-15, 8], [15, 8], [12, -10]]), "#ffd95e", L, 3.5); oval(b, 4, 2, 3.4, 3, "#c97a3a"); };

/** Maus im Raumanzug, Ursprung Kopfmitte. Haltung: "steh", "jubel" (Arme und Beine gespreizt), "traurig" (Pfoten vor dem Gesicht) */
function maus(b, m, farbe, haltung) {
  const [f, hell] = FELL[m.fell], jubel = haltung === "jubel", traurig = haltung === "traurig", weiss = "#fbf4ff", dunkel = shade(farbe, -0.22);
  const glied = (pts, lw) => { for (const [w, col] of [[lw + 8, L], [lw, weiss]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(...pts[0]); b.quadraticCurveTo(...pts[1], ...pts[2]); b.stroke(); } };
  const hand = (x, y) => shape(b, ell(x, y, 11.5), farbe, L, 4);
  const arme = () => { for (const d of [-1, 1]) if (jubel) { glied([[d * 22, 50], [d * 54, 46], [d * 70, 10]], 14); hand(d * 72, 4); } else if (m.nascht && !traurig) { glied([[d * 24, 52], [d * 44, 64], [d * 22, 56]], 13); hand(d * 17, 54); } else if (!traurig) { glied([[d * 24, 52], [d * 40, 62], [d * 36, 78]], 13); hand(d * 36, 80); } };
  // Schwanz, Beine, Stiefel
  for (const [w, col] of [[10, L], [5, hell]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(20, 82); b.bezierCurveTo(58, 96, 52, 62, 70, jubel ? 50 : 68); b.stroke(); }
  for (const d of [-1, 1]) if (jubel) { glied([[d * 13, 80], [d * 26, 92], [d * 38, 98]], 18); shape(b, ell(d * 42, 104, 16, 11, d * 0.7), farbe, L, 4.5); } else { shape(b, box(d * 14 - 11, 78, 22, 20, 5), weiss, L, 4.5); shape(b, box(d * 15 - 15, 90, 30, 16, 8), farbe, L, 4.5); }
  shape(b, box(-28, 34, 56, 56, 20), weiss, L, 5); inside(b, box(-28, 34, 56, 56, 20), () => { b.fillStyle = "rgba(120,80,170,.2)"; b.fillRect(12, 30, 20, 64); b.fillStyle = farbe; b.fillRect(-30, 66, 60, 12); });
  // Kopf: Ohren hängen, wenn das andere Team trifft
  for (const d of [-1, 1]) { const [rx, ry] = m.ohr, x = d * (traurig ? 32 : 25), y = traurig ? -4 : -25, q = d * (traurig ? 0.75 : 0.25); shape(b, ell(x, y, rx, ry * (traurig ? 0.8 : 1), q), f, L, 4.5); oval(b, x, y + 2, rx * 0.58, ry * (traurig ? 0.44 : 0.58), "#ffb0c4", q); }
  shape(b, ell(0, 3, 31, 28), f, L, 4.5); oval(b, 0, 14, 21, 14, hell);
  b.strokeStyle = L; b.lineWidth = 2; for (const d of [-1, 1]) for (const k of [-1, 1]) { b.beginPath(); b.moveTo(d * 14, 14 + k * 2); b.lineTo(d * 32, 14 + k * 6); b.stroke(); }
  if (jubel) { for (const d of [-1, 1]) { b.lineWidth = 4.5; b.beginPath(); b.arc(d * 12.5, -2, 6.5, Math.PI * 1.05, Math.PI * 1.95); b.stroke(); oval(b, d * 21, 9, 5, 3.6, "rgba(255,110,140,.6)"); } shape(b, c => { c.moveTo(-10, 17); c.quadraticCurveTo(0, 14, 10, 17); c.quadraticCurveTo(8, 29, 0, 29); c.quadraticCurveTo(-8, 29, -10, 17); }, "#8c2348", L, 3); oval(b, 0, 25, 5, 3, "#ff8aa0"); }
  if (traurig) shape(b, c => { c.moveTo(-6, 25); c.quadraticCurveTo(0, 19, 6, 25); }, null, L, 3.5);
  shape(b, ell(0, 9, 6, 4.6), "#ff6f8f", L, 3);
  // Helm: Glas, Glanz, Ring in Teamfarbe
  oval(b, 0, -5, 53, 50, "rgba(190,230,255,.17)"); shape(b, ell(0, -5, 54, 51), null, L, 8); shape(b, ell(0, -5, 54, 51), null, "#f6f0ff", 3.5);
  b.strokeStyle = "rgba(255,255,255,.95)"; b.lineWidth = 6; b.beginPath(); b.arc(0, -5, 42, Math.PI * 1.08, Math.PI * 1.32); b.stroke(); b.beginPath(); b.arc(0, -5, 42, Math.PI * 1.41, Math.PI * 1.45); b.stroke();
  shape(b, box(-35, 35, 70, 16, 8), farbe, L, 4.5); b.fillStyle = dunkel; b.fillRect(-28, 44, 56, 4);
  b.strokeStyle = L; b.lineWidth = 4; b.beginPath(); b.moveTo(0, -57); b.lineTo(0, -70); b.stroke(); shape(b, ell(0, -75, 6), farbe, L, 3.5);
  arme();
  if (traurig) for (const d of [-1, 1]) { glied([[d * 25, 54], [d * 52, 44], [d * 24, 4]], 13); shape(b, ell(d * 15, -3, 13, 12), farbe, L, 4); linie(b, [[d * 11, -13], [d * 11, -5]], L, 2.5); linie(b, [[d * 18, -13], [d * 18, -5]], L, 2.5); }
}
const mausEbene = (n, i, haltung) => layer("mond-maus" + n + i + haltung, -92, -86, 92, 122, b => maus(b, MAEUSE[n], TEAM[i], haltung));
/** Augen, die dem Ball folgen; lx, ly: Blick -1..1 */
function augen(c, lx, ly, zu) {
  for (const d of [-1, 1]) if (zu) linie(c, [[d * 12.5 - 7, -4], [d * 12.5 + 7, -4]], L, 4); else { shape(c, ell(d * 12.5, -5, 9.5, 10.5), "#fff", L, 3); oval(c, d * 12.5 + lx * 4.5, -5 + ly * 5, 5, 5.6, "#1d1033"); oval(c, d * 12.5 + lx * 4.5 - 1.6, -7 + ly * 5, 1.7, 1.7, "#fff"); }
}
function blick(s, x, y) {
  const b = (s.view || s.st)?.b; if (!b) return [0, 0.2];
  const dx = b.x - x, dy = b.y - y, d = Math.max(240, Math.hypot(dx, dy)); return [dx / d, dy / d];
}
function zeigMaus(c, s, n, einfach) {
  const m = MAEUSE[n], x = wx(m.x), i = m.x < 0 ? 0 : 1, { t, calm, goalT: g } = s, on = g < JUBEL, sieg = on && s.goalI === i, fuss = huegel(x) + 14, y0 = m.loch ? LOCH_Y - 2 : fuss - SOHLE * m.k;
  // Jubelnde Lochmäuse kommen erst ein Stück heraus, damit die Arme über den Rand reichen
  const heraus = sieg && m.loch ? 48 * m.k * (calm ? 1 : smooth(g * 5) * smooth((JUBEL - g) * 4)) : 0;
  let hoch = heraus, dreh = 0;
  if (!calm) {
    if (sieg) { const u = (g - 0.12 - ((n * 3) % 5) * 0.13) / 2.55; hoch += bogen(u) * (m.loch ? 78 : 190 + (n % 3) * 34); dreh = Math.sin(clamp(u, 0, 1) * Math.PI) * (n % 2 ? 0.34 : -0.3); }
    else if (on) dreh = Math.sin(g * 2.4 + n) * 0.05;
    else if (!einfach) hoch = m.loch ? Math.sin(t * 1.1 + n * 1.9) * 3 : bogen(((t * 0.17 + n * 0.37) % 1) / 0.32) * 30;
  }
  const [lx, ly] = einfach ? [0, 0.35] : blick(s, x, y0 - hoch), ruht = !sieg && !on;
  c.save();
  if (m.loch) { c.beginPath(); c.rect(x - 200, -900, 400, 900 + LOCH_Y); c.ellipse(x, LOCH_Y, 63 * m.k, 59 * m.k, 0, 0, Math.PI); c.clip(); }
  else { const q = 1 - clamp(hoch / 300, 0, 0.6); oval(c, x, fuss, 40 * m.k * q, 7 * q, `rgba(90,40,110,${0.42 * q})`); }
  c.translate(x, y0 - hoch); c.scale(m.k, m.k); c.rotate(dreh + (ruht && !calm ? lx * 0.07 : 0));
  blit(c, mausEbene(n, i, sieg ? "jubel" : on ? "traurig" : "steh"));
  if (ruht) augen(c, lx, ly, !einfach && !calm && (t * 0.23 + n * 0.413) % 1 < 0.03);
  if (m.nascht && ruht) { c.translate(0, 50 + (calm || einfach ? 0 : Math.abs(Math.sin(t * 2.6)) * -9)); kaesestueck(c); }
  c.restore();
}

// ---------- Himmel ----------
const ERDE = [430, 0, 118];
/** Wolkenband der Erde; keine Wolke liegt auf der Stoßkante der Wiederholung */
const wolken = () => layer("mond-wolken", 0, -ERDE[2], ERDE[2] * 3, ERDE[2], b => {
  b.strokeStyle = "rgba(255,255,255,.9)"; b.lineCap = "round";
  for (const [x, y, l, d] of [[20, -84, 70, 11], [60, -70, 46, 9], [150, -30, 84, 13], [178, -14, 40, 9], [40, 22, 64, 12], [250, 44, 80, 12], [232, 60, 40, 9], [284, -70, 58, 10], [120, 86, 80, 11], [290, 4, 46, 10]]) { b.lineWidth = d; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 7, x + l, y); b.stroke(); }
});
function erde(b, x, y, r) {
  glow(b, x, y, r * 2.5, "128,190,255", 0.55);
  for (const [k, a] of [[1.17, 0.13], [1.1, 0.2], [1.045, 0.42]]) oval(b, x, y, r * k, r * k, `rgba(168,224,255,${a})`);
  oval(b, x, y, r, r, "#2c86dd");
  inside(b, ell(x, y, r), () => { for (const [dx, dy, a, c, q] of [[-60, -42, 52, 30, 0.4], [-34, 8, 24, 20, 0.2], [-22, 46, 26, 44, -0.3], [62, -14, 36, 50, 0.3], [30, -70, 30, 16, -0.2], [46, 82, 46, 18, 0]]) { oval(b, x + dx + 3, y + dy + 4, a, c, "#2169bd", q); oval(b, x + dx, y + dy, a, c, "#5ccf78", q); oval(b, x + dx - a * 0.2, y + dy - c * 0.25, a * 0.5, c * 0.45, "#8be08a", q); } });
}
function erdWolken(c, t) {
  const x = wx(ERDE[0]), y = ERDE[1], r = ERDE[2];
  inside(c, ell(x, y, r), () => { tile(c, wolken(), t * 5 - x, x - r, x + r, y); c.fillStyle = "rgba(24,10,92,.4)"; c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.arc(x - 42, y - 34, r + 14, 0, TAU, true); c.fill(); });
  shape(c, ell(x, y, r), null, "#241a63", 4);
}
/** Eine Maus an der Leine schwebt einem Käsestück nach; beim Tor erwischt sie es */
function ausreisser(c, s) {
  const t = s.calm ? 1 : s.t, g = s.goalT, ax = wx(-722), ay = huegel(ax) + 6, x = wx(-800) + Math.sin(t * 0.31) * 16, y = -36 + Math.sin(t * 0.47) * 12, nah = g < JUBEL && !s.calm ? smooth(g / 0.7) * smooth((JUBEL - g) / 0.6) : 0;
  for (const [w, col] of [[7, L], [3.5, "#ffe9f4"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.bezierCurveTo(ax + 34, ay - 90, x - 70, y + 120, x - 14, y + 26); c.stroke(); }
  c.save(); c.translate(x + 74 - nah * 38, y - 14 + Math.sin(t * 0.8) * 5 + nah * 8); c.rotate(t * 0.3 * (1 - nah)); c.scale(1.15, 1.15); kaesestueck(c); c.restore();
  c.save(); c.translate(x, y); c.rotate(0.62 + Math.sin(t * 0.4) * 0.1); c.scale(0.56, 0.56); blit(c, layer("mond-ausreisser", -92, -86, 92, 122, b => maus(b, { fell: "braun", ohr: [22, 23] }, "#ffd95e", "jubel"), 0.6)); c.restore();
}

// ---------- Käsereibe als Rakete, Fahne, Krümel ----------
const RAKETE = -238;
function reibe(b) {
  for (const d of [-1, 1]) shape(b, poly([[d * 44, -58], [d * 82, 2], [d * 80, 24], [d * 40, 2]]), d < 0 ? "#ea4b4b" : "#c0334c", L, 5);
  const griff = c => { c.moveTo(-20, -190); c.lineTo(-20, -218); c.quadraticCurveTo(0, -250, 20, -218); c.lineTo(20, -190); };
  shape(b, griff, null, L, 20); shape(b, griff, null, "#ea4b4b", 11);
  const k = poly([[-34, -196], [34, -196], [54, 0], [-54, 0]]); shape(b, k, linX(b, -54, 54, [[0, "#8796c0"], [0.35, "#f3f8ff"], [0.62, "#c6d2ee"], [1, "#6d78a8"]]), L, 6);
  inside(b, k, () => { for (let r = 0; r < 6; r++) for (let q = -3; q <= 3; q++) { const x = q * 18 + (r % 2) * 9, y = -82 + r * 14; if (Math.abs(x) > 42) continue; oval(b, x, y, 6, 4.4, "#434c7c"); b.strokeStyle = "#fff"; b.lineWidth = 2; b.beginPath(); b.arc(x, y, 6, 0.3, 2.8); b.stroke(); } });
  linie(b, [[39, -170], [50, -20]], LICHT, 4);
  shape(b, ell(0, -140, 26), "#ffd95e", L, 5); shape(b, ell(0, -140, 17), "#4fb8e8", L, 4); b.strokeStyle = "#fff"; b.lineWidth = 4; b.beginPath(); b.arc(0, -140, 10, 3.4, 4.6); b.stroke();
  shape(b, box(-46, -4, 92, 14, 4), "#59668f", L, 5);
}
const BAUSCH = [[-14, 6, 18], [12, 9, 17], [0, -8, 20]];
const wolke = c => blit(c, layer("mond-wolke", -40, -40, 40, 40, b => {
  for (const [x, y, q] of BAUSCH) oval(b, x, y, q + 3, q + 3, "#b98fc8"); for (const [x, y, q] of BAUSCH) oval(b, x, y, q, q, "#fff3d2"); for (const [x, y, q] of BAUSCH) oval(b, x - 3, y - 4, q * 0.7, q * 0.7, "#fffcf0");
}));
function rakete(c, s) {
  const x = wx(RAKETE), y = huegel(x) + 16, g = s.goalT, fliegt = g < JUBEL && !s.calm, AB = 1.25, HOCH = 900;
  let h = 0;
  if (fliegt) h = g < 0.2 ? 0 : g < 0.2 + AB ? HOCH * ((g - 0.2) / AB) ** 2.1 : HOCH * (1 - smooth((g - 1.9) / 1.35)) ** 2;
  c.save(); c.beginPath(); c.moveTo(x - 260, -1200); c.lineTo(x + 260, -1200); for (let q = 260; q >= -260; q -= 20) c.lineTo(x + q, huegel(x + q) + 4); c.closePath(); c.clip();
  if (fliegt) {
    // Rauchfahne: Wolken bleiben, wo die Rakete war, und quellen langsam auf
    const puff = (px, py, alter, dauer, r) => { if (alter <= 0 || alter >= dauer) return; const u = alter / dauer, k = r * (0.5 + u) * (1 - u ** 4); c.save(); c.translate(px, py); c.scale(k, k); wolke(c); c.restore(); };
    for (let k = 12; k >= 0; k--) { const [q] = streu(k + 3); puff(x + (q - 0.5) * 44, y - 10 - k * 44, g - 0.2 - AB * (k * 44 / HOCH) ** 0.476, 1.7, 0.75 + q * 0.4); }
    for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { puff(x + d * (24 + k * 34 + clamp(g, 0, 1.4) * 26), y - 12 - k * 4, g - k * 0.09, 1.9, 0.95 - k * 0.12); puff(x + d * (24 + k * 26), y - 8, g - 2.75 - k * 0.06, 0.7, 0.7); }
    if (h > 0) { const l = 62 + Math.sin(g * 9) * 10; shape(c, poly([[x - 24, y + 8 - h], [x + 24, y + 8 - h], [x, y + 8 + l - h]]), "#ff9d3a", L, 5); shape(c, poly([[x - 12, y + 10 - h], [x + 12, y + 10 - h], [x, y + 8 + l * 0.6 - h]]), "#fff0a0", null); }
  }
  const zitter = fliegt && g < 0.2 ? Math.sin(g * 60) * 1.5 : 0; c.translate(x + zitter, y - h); c.scale(0.86, 0.86); blit(c, layer("mond-reibe", -92, -256, 92, 32, reibe)); c.restore();
}
/** Fahne in beiden Teamfarben; sie schwingt langsam nach, beim Tor stärker */
function fahne(c, s) {
  const x = wx(62), y = huegel(x) + 12, t = s.calm ? 0.8 : s.t, k = s.goalT < JUBEL && !s.calm ? 9 : 4, ho = 92, w = 62;
  linie(c, [[x, y], [x, y - ho]], L, 10); linie(c, [[x, y], [x, y - ho]], "#efe6ff", 4.5);
  for (let i = 0; i < 2; i++) { const a = y - ho + i * 19, q = u => Math.sin(t * 1.6 - u * 3) * k * u; shape(c, b => { b.moveTo(x + 3, a); b.quadraticCurveTo(x + w * 0.5, a + q(0.5) * 2, x + w, a + q(1)); b.lineTo(x + w, a + 19 + q(1)); b.quadraticCurveTo(x + w * 0.5, a + 19 + q(0.5) * 2, x + 3, a + 19); b.closePath(); }, TEAM[i], L, 4); }
  shape(c, ell(x, y - ho - 2, 6), "#ffd95e", L, 3.5);
}
/** Käsekrümel steigen beim Tor hinter den Hügeln auf und sinken in langen Bögen (hinter Mäusen und Ball) */
function kruemel(c, g) {
  const l = layer("mond-kruemel", -20, -20, 20, 20, b => { shape(b, poly([[-16, 9], [-13, -5], [8, -14], [16, -2], [15, 10]]), "#ffd95e", L, 4); shape(b, poly([[-15, 9], [-13, -3], [15, -1], [14, 9]]), "#f2ae48", null); oval(b, 3, 4, 4.6, 4, "#a8583f"); oval(b, -8, 3, 2.6, 2.4, "#a8583f"); linie(b, [[-8, -5], [7, -11]], "#fff6c4", 2.5); });
  for (let i = 0; i < 24; i++) {
    const [a, b] = streu(i + 1), u = (g - b * 0.45) / 2.75; if (u <= 0 || u >= 1) continue;
    const x = wx(-840 + a * 1680) + (a - 0.5) * 160 * u, y = huegel(x) + 26 - bogen(u) * (190 + b * 190), k = i % 3 ? 0.55 : 0.95;
    c.save(); c.globalAlpha = Math.min(1, u * 9, (1 - u) * 7); c.translate(x, y); c.rotate(i + u * (i % 2 ? 3 : -3)); c.scale(k, k); blit(c, l); c.restore();
  }
}

// ---------- Boden ----------
// Große Löcher [Abstand, y, Breite] nur, wo keine Linie läuft und niemand startet; Pfotenspuren [Abstand, y, Schritte, Richtung]
const BODEN = [[-300, 414, 40], [-404, 474, 44], [-205, 506, 44], [-590, 480, 44], [250, 398, 36], [408, 446, 48], [214, 484, 36], [592, 474, 44]];
const SPUR = [[-330, 372, 6, 1], [-190, 590, 4, -1], [300, 372, 5, 1], [190, 572, 4, 1]];
function pfote(b, x, y, k) { b.beginPath(); b.ellipse(x, y, 7 * k, 3.6 * k, 0, 0, TAU); for (const d of [-1, 0, 1]) { b.moveTo(x + 10 * k + 2, y + d * 3.6 * k); b.ellipse(x + (10 - Math.abs(d) * 2) * k, y + d * 3.6 * k, 2.7 * k, 1.6 * k, 0, 0, TAU); } b.fill(); }
function boden(b, R, { pitch, fieldLines, front }) {
  const w = R.x1 - R.x0, K = ["#8a5a94", "#d9a25c", "#fffce6"];
  b.fillStyle = "#fbeeb4"; b.fillRect(R.x0, FT, w, R.y1 - FT); pitch(b, R, "#fff3bd", "#f6e6a4", null);
  b.fillStyle = lin(b, FT, FT + 230, [[0, "rgba(140,84,196,.6)"], [0.4, "rgba(160,110,214,.24)"], [1, "rgba(170,120,220,0)"]]); b.fillRect(R.x0, FT, w, 230);
  b.fillStyle = linX(b, M - 900, M + 900, [[0, "rgba(150,96,206,.3)"], [0.25, "rgba(150,96,206,0)"], [0.75, "rgba(150,96,206,0)"], [1, "rgba(150,96,206,.3)"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  for (const [x, y, a] of BODEN) loch(b, wx(x), y, a, a * 0.38, K, 0.5);
  b.fillStyle = "rgba(122,84,150,.34)"; for (const [x, y, n, d] of SPUR) for (let i = 0; i < n; i++) pfote(b, wx(x + d * i * 30), y + (i % 2 ? 7 : -3) - i * 3, 0.95);
  linie(b, [[R.x0, FT + 1], [R.x1, FT + 1]], "rgba(92,48,128,.6)", 5);
  // Linien weiß mit violetter Kante, damit sie auf dem hellen Käse stehen
  for (const [dx, dy] of [[0, 2.6], [1.8, 1], [-1.8, 1]]) { b.save(); b.translate(dx, dy); fieldLines(b, "#a98bb8", R); b.restore(); }
  fieldLines(b, "#ffffff", R);
  // Vorderkante: angeschnittener Käse, darunter die rote Wachsrinde
  const y = G + 42, r = rng(31); b.fillStyle = lin(b, y, y + 22, [[0, "#f3c968"], [1, "#d9974a"]]); b.fillRect(R.x0, y, w, R.y1 - y); linie(b, [[R.x0, y], [R.x1, y]], "#fffbe0", 5);
  for (let x = R.x0 + 30; x < R.x1; x += r(70, 150)) loch(b, x, y + 8, r(7, 12), 4, GOLD.loch);
  shape(b, c => { c.moveTo(R.x0, R.y1 + 9); c.lineTo(R.x0, y + 17); for (let x = R.x0; x < R.x1 + 90; x += 90) c.quadraticCurveTo(x + 45, y + 9 + Math.sin(x) * 4, x + 90, y + 17); c.lineTo(R.x1 + 90, R.y1 + 9); c.closePath(); }, "#c93a4a", L, 5);
  linie(b, [[R.x0, y + 25], [R.x1, y + 25]], "rgba(255,190,190,.5)", 4);
  front(b, R, "", "#2a1140", "", true);
}

// ---------- Hindernisse ----------
/** Kugelkäse in rotem Wachs, eine Ecke fehlt; der Rand der Kontur liegt genau auf dem Radius r */
function kugelkaese(c, o, q, t, calm) {
  const r = o.r, f = clamp(1 - (t - (o.hitT ?? -9)) / 0.3, 0, 1), z = calm ? 0 : t;
  oval(c, q.x, G - 3, r * 1.15, 8, "rgba(84,40,110,.2)");
  const kreist = vorn => { for (let i = 0; i < 3; i++) { const a = z * 0.9 + i * TAU / 3 + o.cx; if (Math.sin(a) > 0 !== vorn) continue; shape(c, ell(q.x + Math.cos(a) * r * 1.5, q.y + Math.sin(a) * r * 0.42, 4 + i * 0.6), "#ffd95e", L, 2.5); } };
  kreist(false);
  c.save(); c.translate(q.x, q.y);
  c.save(); c.rotate(z * 0.35 + (o.sign < 0 ? 2.4 : 0)); blit(c, layer("mond-kugel" + r, -r - 1, -r - 1, r + 1, r + 1, b => {
    shape(b, ell(0, 0, r - 2), "#ec3f45", null);
    inside(b, ell(0, 0, r - 2), () => { b.strokeStyle = "rgba(150,16,60,.45)"; b.lineWidth = r * 0.09; b.beginPath(); b.ellipse(0, 0, r * 0.42, r, 0.6, 0, TAU); b.stroke(); });
    // Anschnitt: gelbe Schnittfläche mit Löchern
    inside(b, ell(0, 0, r - 2), () => { b.rotate(-0.7); shape(b, box(r * 0.3, -r * 1.2, r * 1.2, r * 2.4, 0), "#ffd95e", INK, 3.5); b.fillStyle = "#fff0a8"; b.fillRect(r * 0.36, -r, r * 0.09, r * 2); for (const [x, y, k] of [[0.62, -0.26, 0.15], [0.7, 0.24, 0.11], [0.5, 0.52, 0.08]]) loch(b, r * x, r * y, r * k, r * k, GOLD.loch); });
  }, 1.4)); c.restore();
  blit(c, layer("mond-wachs" + r, -r - 1, -r - 1, r + 1, r + 1, b => {   // Schatten, Glanz und Erdlicht drehen sich nicht mit
    inside(b, ell(0, 0, r - 2), () => { b.fillStyle = "rgba(96,8,66,.42)"; b.beginPath(); b.arc(0, 0, r + 2, 0, TAU); b.arc(-r * 0.16, -r * 0.24, r, 0, TAU, true); b.fill(); });
    b.strokeStyle = "rgba(255,255,255,.9)"; b.lineWidth = r * 0.15; b.beginPath(); b.arc(0, 0, r * 0.66, 3.5, 4.25); b.stroke(); b.beginPath(); b.arc(0, 0, r * 0.66, 4.55, 4.6); b.stroke();
    b.strokeStyle = LICHT; b.lineWidth = r * 0.07; b.beginPath(); b.arc(0, 0, r * 0.84, -0.7, 0.35); b.stroke();
    shape(b, ell(0, 0, r - 2), null, INK, 4);
  }, 1.4));
  if (f > 0) oval(c, 0, 0, r - 2, r - 2, `rgba(255,255,255,${f * 0.45})`);
  c.restore(); kreist(true);
  if (f > 0) for (let i = 0; i < 7; i++) { const a = i * 0.9, d = r + (1 - f) * 34; oval(c, q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, 4 * f, 4 * f, "#fff0a8"); }
}
/** Käseblock mit Wachs oben und an der Außenseite; Außenkante der Kontur = Maß der Physik */
function block(c, o, q) {
  const w = o.w, h = o.block ? G - q.y : o.h, d = o.sign;
  if (o.block) oval(c, q.x, G + 3, w * 0.56, 11, "rgba(84,40,110,.36)");
  blit(c, layer("mond-block" + w + "x" + h + d, -w / 2, 0, w / 2, h + 1, b => {
    const p = box(-w / 2 + 2, 2, w - 4, h - 3, [9, 9, 4, 4]); shape(b, p, lin(b, 0, h, [[0, "#ffdf78"], [1, "#efad4e"]]), null);
    inside(b, p, () => {
      for (const [u, v, r] of o.block ? [[-0.24, 0.5, 13], [0.1, 0.74, 15], [0.18, 0.36, 8], [-0.36, 0.95, 12], [0.36, 0.94, 9]] : [[-0.25, 0.75, 4], [0.2, 0.8, 5]]) loch(b, d * u * w, v * h, r * 1.05, r, ["#6e2f4c", "#b8663c", "#fff0b0"]);
      const s = Math.min(16, w * 0.14), x = d > 0 ? w / 2 - s : -w / 2, k = Math.min(17, h * 0.6);
      b.fillStyle = "#b52b48"; b.fillRect(x, 0, s, h); linie(b, [[d > 0 ? x : x + s, 0], [d > 0 ? x : x + s, h]], INK, 3);
      shape(b, c2 => { c2.moveTo(-w / 2 - 5, -5); c2.lineTo(-w / 2 - 5, k); for (let i = 0; i < 4; i++) c2.quadraticCurveTo(-w / 2 + (i + 0.5) * w / 4, k + (i % 2 ? 2 : 11) * (o.block ? 1 : 0.3), -w / 2 + (i + 1) * w / 4 + (i === 3 ? 5 : 0), k); c2.lineTo(w / 2 + 5, -5); c2.closePath(); }, "#ec3f45", INK, 3);
      b.fillStyle = "rgba(255,255,255,.75)"; b.fillRect(-w / 2 + 8, 5, w - 16, 3.5);
    });
    shape(b, p, null, INK, 4);
  }, 1.4), q.x, q.y);
}

// ---------- Käsestaub ----------
// Eigene Teilchen: Wo ein Spieler landet oder der Ball aufprallt, steigt heller Staub auf und sinkt kaum (wenig Schwerkraft).
const STAUB = 1.5;                                  // Sekunden
const staub = [], vorher = { t: -1, p: [0, 0], vy: 0 };
function staubSpur(st, t) {
  if (t < vorher.t || t - vorher.t > 0.5) staub.length = 0; else {
    const neu = (x, n) => { for (let i = 0; i < n; i++) staub.push({ x: x + (i - (n - 1) / 2) * 12, t: t + i % 2 * 0.05, d: (i - (n - 1) / 2) * 34, k: 0.75 + streu(i + 2)[0] * 0.6 }); };
    st.p.forEach((p, i) => { if (vorher.p[i] > 240 && p.vy <= 0 && p.y > G - 90) neu(p.x, 5); });
    if (vorher.vy > 260 && st.b.vy <= 0 && st.b.y > G - 60) neu(st.b.x, 4);
    while (staub.length && (t - staub[0].t > STAUB + 0.1 || staub.length > 40)) staub.shift();
  }
  vorher.t = t; vorher.p = st.p.map(p => p.vy); vorher.vy = st.b.vy;
}

const kaesemond = kit => ({
  bg(b, R) {
    frisch(); const w = R.x1 - R.x0, r = rng(11);
    b.fillStyle = lin(b, Math.min(R.y0, -100), FT, [[0, "#1b1150"], [0.45, "#43257f"], [0.78, "#8a4497"], [1, "#d37aa0"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    for (let i = 0; i < 120; i++) oval(b, r(R.x0, R.x1), r(R.y0, 130), r(1, 2.6), r(1, 2.6), `rgba(255,240,226,${r(0.3, 0.9)})`);
    erde(b, wx(ERDE[0]), ERDE[1], ERDE[2]);
    // Ferne Käseberge blass im Abendlicht, davor eine goldene Ecke und der angeschnittene Laib
    ecke(b, wx(-790), 268, 400, 236, 1, FERN, [[0.3, 0.4, 17], [0.7, 0.5, 13]]); ecke(b, wx(96), 272, 560, 180, -1, FERN, [[0.16, 0.42, 13], [0.86, 0.38, 15]]); ecke(b, wx(850), 268, 340, 230, -1, FERN, [[0.5, 0.42, 16]]);
    b.fillStyle = lin(b, 60, 260, [[0, "rgba(216,128,170,0)"], [1, "rgba(224,140,176,.6)"]]); b.fillRect(R.x0, 60, w, 220);
    ecke(b, wx(-512), 262, 330, 236, 1, GOLD, [[0.16, 0.42, 20], [0.36, 0.3, 11], [0.6, 0.42, 17], [0.82, 0.26, 12]]);
    laib(b, wx(560), 160);
    // Hügel mit den großen Löchern
    const kamm = []; for (let x = R.x0; x <= R.x1 + 12; x += 12) kamm.push([x, huegel(x)]);
    const p = poly([[R.x0, FT + 8], ...kamm, [R.x1 + 12, FT + 8]]); shape(b, p, lin(b, 180, FT, [[0, "#ffe9a2"], [0.55, "#f3c877"], [1, "#b9799a"]]), L, 6);
    inside(b, p, () => { linie(b, kamm.map(([x, y]) => [x, y + 8]), "#fff7d0", 8); linie(b, kamm.map(([x, y]) => [x, y + 4]), LICHT, 3.5); for (const [x, y, q] of [[-880, 262, 13], [-712, 296, 14], [-560, 250, 11], [-385, 268, 15], [-318, 300, 11], [-238, 262, 13], [-62, 262, 11], [14, 290, 15], [62, 262, 9], [240, 272, 14], [308, 300, 12], [386, 262, 12], [560, 262, 13], [632, 294, 14], [706, 264, 11], [880, 270, 13]]) loch(b, wx(x), y, q * 1.1, q); });
    for (const m of MAEUSE) if (m.loch) loch(b, wx(m.x), LOCH_Y, 66 * m.k, 61 * m.k, ["#3f1c49", "#7d3f55", "#fff7d0"]);
    boden(b, R, kit);
  },
  mid(c, s) {
    frisch(); const { calm, goalT: g } = s, t = calm ? 2 : s.t;
    [[-330, -150], [-90, -60], [170, 30], [690, -100], [-860, -60]].forEach(([x, y], i) => { c.fillStyle = `rgba(255,246,214,${0.55 + 0.45 * Math.sin(t * 1.3 + i * 2)})`; c.beginPath(); star(wx(x), y, 12, 3, 4)(c); c.fill(); });
    erdWolken(c, t); ausreisser(c, s);
    if (g < JUBEL && !calm) kruemel(c, g);
    rakete(c, s); fahne(c, s);
    if (!s.still || s.st) MAEUSE.forEach((m, n) => zeigMaus(c, s, n, !!s.still));
  },
  lite(c, s) { frisch(); MAEUSE.forEach((m, n) => zeigMaus(c, s, n, true)); },
  obs(c, o, q, t, el, s) {
    if (o.t === "bump") kugelkaese(c, o, q, t, s.calm); else if (o.t === "plat") block(c, o, q); else return false;
    return true;
  },
  air(c, s) {
    if (s.calm) return;
    const { t, x0, x1 } = s, w = x1 - x0; staubSpur(s.st, t);
    for (const p of staub) {
      const a = t - p.t, u = a / STAUB; if (a <= 0 || u >= 1) continue;
      const k = (0.22 + u * 0.4) * (1 - u ** 3) * p.k; c.save(); c.translate(p.x + p.d * smooth(u * 0.7 + 0.15), G - 2 - u * 38 * p.k); c.scale(k, k); wolke(c); c.restore();
    }
    for (let i = 0; i < 9; i++) { const [a, b] = streu(i + 1); oval(c, x0 + ((a * w + t * (5 + i % 4 * 2)) % w), 250 - ((b * 480 + t * 7) % 480), 2.6, 2.2, "rgba(255,232,160,.7)"); }
  },
});

/** Zeichenhilfen aus render.js hinein, Arena heraus */
export const makeArenaMond = kit => ({ mond: kaesemond(kit) });
/** Farben der Hindernisse in der kleinen Vorschau (render.js, layoutPreview) */
export const MOND_STYLE = { mond: { plat: "#f8c765", edge: "#ec3f45", block: "#ffd95e", bump: "#ec3f45" } };
