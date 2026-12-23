// Kinderzimmer bei Nacht: Wenn das Licht ausgeht, spielt das Spielzeug Fußball. Der Plüschelefant "Schlummi" schläft, bis der
// erste Kopf den Ball berührt. Dann hebt er mit beiden Pfoten ein Stück Murmelbahn (oder mit dem Rüssel einen Bauklotz)
// ins Spiel. Eine Glasmurmel läuft durch die Bauklotz-Burg und läutet die Glocke, danach kündigt sich an, was gleich passiert.
// Regeln fürs Auge: weißer Rand = fest, roter Pfeil = gleich bewegt sich etwas dorthin.
import { W, G, GOAL_W, GOAL_H } from "/js/content/config.js";
import { INK, TAU, back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shade, shape, smooth } from "../kit.js";

const FT = 330, M = W / 2, NA = "#17204f";            // NA: Kontur der Kulisse (weicher als INK)
const kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const mix = (a, b, k) => a + (b - a) * k;
const TEAM = ["255,122,40", "40,214,240"], TCOL = ["#ff7a28", "#28d6f0"];
let flach = false;                                    // flaches Bild (Handy quer): Elefant tiefer und kleiner, Mütze zur Seite
const male = (c, key, r, draw, x = 0, y = 0) => blit(c, layer("kz-" + key, ...r, draw), x, y);

// ---------- Mechanik: alles steht im Hindernis (u Uhr, k 0 schläft bis 1 wach, sg erste Seite, hz Zeit seit Treffer) ----------
const WARN = 1.4, KETTE = 2.4;                        // Ankündigung; so lange läuft vorher die Murmel
/** Takt eines Hindernisses: n-te Aktion, seit ihr vergangene Zeit, Rest bis zur nächsten, Ankündigung 0..1 */
function takt(o) {
  const q = o.u - o.T, n = Math.floor(q / o.per), seit = q - n * o.per, rest = n < 0 ? -q : o.per - seit;
  return { n: Math.max(n, -1), seit, rest, warn: rest < WARN ? clamp((WARN - rest) / 0.2, 0, 1) : 0 };
}
/** Halter (Rinne, Pendelklotz): Lage p von -1 bis 1, wechselt streng ab und beginnt waagerecht in der Mitte */
function lage(o) {
  const T = takt(o), d = o.sg * (T.n % 2 ? -1 : 1);   // n = -1 (noch nichts passiert) zählt nur über p
  return { ...T, d, next: T.n < 0 ? o.sg : -d, p: T.n < 0 ? 0 : mix(T.n ? -d : 0, d, smooth(T.seit / 0.6)) };
}
const RY = 274, RL = 196, RK = 0.17;                  // Rinne: Höhe, halbe Länge, Neigung
const kippt = o => lage(o).p * RK, rinneY = o => mix(304, RY, smooth(o.k)) + nachwippen(o.hz) * 13;
const KR = 47, pendel = o => { const p = lage(o).p; return { x: M + p * 160, y: 312 - 22 * p * p, p }; };
// Zug: gerade Strecke von Bahnhof zu Bahnhof, fährt abwechselnd hin und zurück
const X0 = M - 540, X1 = M + 540, V = 340, CL = 124;
function zug(o) {
  const T = takt(o), d = o.sg * (T.n < 0 ? 1 : T.n % 2 ? -1 : 1), s = T.n < 0 ? -1 : T.seit * V, ende = X1 - X0 + CL * (o.last.length + 1);
  return { ...T, d, next: T.n < 0 ? o.sg : -d, s, da: s >= 0 && s < ende };
}
const wagenX = (Z, i) => (Z.d > 0 ? X0 : X1) + Z.d * (Z.s - 40 - i * CL);
/** Oberkante über dem Boden an der Stelle dx (in Fahrtrichtung): 0 Lok, 1 Würfel, 2 Dach, 3 Bogen */
const hoch = (art, dx) => (art === 0 ? (dx < 8 ? 100 : 72) : art === 1 ? 104 : art === 2 ? 38 + 70 * clamp(1 - Math.abs(dx) / 58, 0, 1) : 88);
// Bodenklotz: duckt sich, hüpft und nimmt mit, was auf ihm liegt
const KW = 76, KH = 92, sprung = o => { const T = takt(o); return T.n < 0 || T.seit > 0.6 ? 0 : Math.sin(T.seit / 0.6 * Math.PI) * 84; };

const teil = (t, x, y, w, h, T, per, mehr) => ({ t: "kz-" + t, x, y, w, h, T, per, sg: 1, u: 0, k: 0, hz: 9, ...mehr });
const LAYOUTS = [
  () => [teil("rinne", M, RY, RL * 2, 30, 4, 9), teil("zug", M, G, X1 - X0, 104, 6.9, 18, { last: [1, 2], hw: [9, 9, 9], gast: 0 })],
  () => [teil("rinne", M, RY, RL * 2, 30, 4, 7), ...[-1, 1].map(s => teil("klotz", M + s * 215, G, KW * 2, KH, 7.5, 7))],
  () => [teil("pendel", M, 312, KR * 2, KR * 2, 4, 9), teil("zug", M, G, X1 - X0, 104, 6.9, 9, { last: [3, 1], hw: [9, 9, 9], gast: 0 })],
];
let S = { t: 0, goalT: 9, goalI: 0, st: null };       // Stand des laufenden Bilds (obs bekommt ihn nicht)
/** Jubel 0..1 (mit Überschwingen): dauert länger als das Torbanner, endet mit der ersten Ballberührung danach */
const JUB = 4.6, jubel = () => { const g = S.goalT; return (g < 0.45 ? back(g / 0.45) : 1 - smooth((g - JUB + 0.6) / 0.6)) * (1 - S.st.obs[0].k); };
const nachwippen = hz => (hz < 0.9 ? Math.sin(hz * 15) * Math.exp(-hz * 4.5) : 0);

// ---------- Kulisse, einmal gezeichnet ----------
const LAMPE = "255,190,96";
function wand(b, R) {
  const w = R.x1 - R.x0, h = FT - R.y0;
  b.fillStyle = lin(b, R.y0, FT, [[0, "#121b50"], [0.55, "#22387c"], [1, "#3c5299"]]); b.fillRect(R.x0, R.y0, w, h);
  b.fillStyle = linX(b, 1040, R.x1, [[0, "rgba(140,50,120,0)"], [0.45, "rgba(150,74,96,.62)"], [1, "rgba(104,48,84,.7)"]]); b.fillRect(1040, R.y0, R.x1 - 1040, h);
  b.fillStyle = "rgba(140,175,255,.05)"; for (let x = Math.floor(R.x0 / 220) * 220; x < R.x1; x += 220) b.fillRect(x, R.y0, 110, h);
  const r = rng(12); b.fillStyle = "rgba(170,196,255,.085)";
  for (let i = 0; i < 46; i++) {
    const x = R.x0 + (i % 12) * w / 11 + (Math.floor(i / 12) % 2) * 90, y = -250 + Math.floor(i / 12) * 118 + r(-6, 6); b.beginPath();
    if (i % 2) { b.arc(x, y, 15, 0.6, TAU - 1.2); b.quadraticCurveTo(x - 1, y + 1, x + 12, y + 9); } else for (const [dx, dy, q] of [[-15, 3, 10], [0, -5, 14], [16, 3, 11]]) { b.moveTo(x + dx + q, y + dy); b.arc(x + dx, y + dy, q, 0, TAU); }
    b.fill();
  }
  const FX = flach ? 176 : 262, FY = flach ? -8 : -78, q = flach ? 0.52 : 0.88;   // Mondfenster
  glow(b, LX, 70, 720, "255,146,84", 0.5); glow(b, FX, FY, 520, "150,205,255", 0.42);
  // Lampenschein: nach unten klar, nach oben weich auslaufend
  const kegel = (y0, y1, w0, w1, a) => { b.fillStyle = lin(b, y0, y1, [[0, `rgba(255,206,116,${a})`], [0.55, `rgba(${LAMPE},${a * 0.4})`], [1, `rgba(${LAMPE},0)`]]); b.beginPath(); poly([[LX - w0, y0], [LX + w0, y0], [LX + w1, y1], [LX - w1, y1]])(b); b.fill(); };
  for (let i = 0; i < 9; i++) { kegel(LY - 314, -190, 10 + i * 5, 40 + i * 24, 0.055); kegel(LY - 192, FT + 60, 60 + i * 5, 190 + i * 24, 0.075); }
  // Mondfenster
  b.save(); b.translate(FX, FY); b.scale(q, q); shape(b, ell(0, 0, 148), "#7c62ab", NA, 6); shape(b, ell(0, 0, 122), "#0e1c55", NA, 5);
  inside(b, ell(0, 0, 120), () => {
    b.fillStyle = lin(b, -120, 120, [[0, "#0d1c58"], [0.6, "#2558a4"], [1, "#5fa3d8"]]); b.fillRect(-130, -130, 260, 260);
    glow(b, 34, -20, 120, "250,214,120", 0.6); b.fillStyle = "#efc968"; punkt(b, 34, -20, 44); b.fillStyle = "rgba(196,140,70,.45)"; for (const [dx, dy, r1] of [[20, -32, 9], [48, -6, 12], [26, 0, 5]]) punkt(b, dx, dy, r1);
    b.fillStyle = "#fff"; for (const [dx, dy, r1] of [[-70, -60, 3], [-40, -84, 2], [-86, -10, 2.4], [-52, -22, 2], [90, 34, 2]]) punkt(b, dx, dy, r1);
    b.fillStyle = "#1b3f7c"; for (const [dx, r1] of [[-90, 66], [-20, 84], [70, 70], [130, 60]]) punkt(b, dx, 148, r1);
  });
  b.fillStyle = "#7c62ab"; b.fillRect(-6, -120, 12, 240); b.fillRect(-120, -6, 240, 12);
  b.strokeStyle = "rgba(255,255,255,.3)"; b.lineWidth = 6; b.beginPath(); b.arc(0, 0, 138, 3.5, 5.2); b.stroke(); b.restore();
  // Mondstrahl, ganz schwach
  b.fillStyle = lin(b, FY, FT, [[0, "rgba(160,205,255,.16)"], [1, "rgba(160,205,255,.05)"]]); b.beginPath(); poly([[FX - 96 * q, FY + 30], [FX + 84 * q, FY - 70 * q], [MOND[0] + 150, FT], [MOND[0] - 190, FT]])(b); b.fill();
  // Leuchtsterne und Fußleiste
  b.fillStyle = "rgba(201,247,166,.3)"; for (const [x, y, q] of LEUCHT) stern(b, q, x, y, x);
  b.fillStyle = lin(b, 268, FT, [[0, "#566cb4"], [1, "#354786"]]); b.fillRect(R.x0, 274, w, FT - 274); b.fillStyle = "rgba(255,255,255,.28)"; b.fillRect(R.x0, 274, w, 5); b.fillStyle = "rgba(14,20,70,.4)"; b.fillRect(R.x0, 268, w, 6);
  b.fillStyle = linX(b, 1000, 1800, [[0, "rgba(255,190,110,0)"], [0.5, "rgba(255,190,110,.34)"], [1, "rgba(255,190,110,0)"]]); b.fillRect(1000, 274, 800, FT - 274);
}
const MOND = [452, 432];                              // Mitte des Fensterscheins auf dem Boden
/** Schaumstoff-Puzzlematte in Beere und Pflaume, jede Kante mit runder Nase; Mond- und Lampenschein liegen darauf */
function boden(b, R, L) {
  const C1 = "#863f7c", C2 = "#7a3b79", ys = [330, 380, 450, 548, 684, 860], n = 8, w = W / n;
  b.fillStyle = C1; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); L.pitch(b, R, C1, C1, null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Kanten als Kurven, z = 1 zeichnet vorwärts, z = -1 rückwärts; f = Punkt anfügen
  const quer = (i, k, d, z) => { const y = ys[i], s = kAt(y) * 1.45, m = (at(k * w, y) + at(k * w + w, y)) / 2, g = i ? -d * (ys[i + 1] - y || 60) * 0.32 : 0; b.lineTo(at((z > 0 ? k : k + 1) * w, y), y); b.lineTo(m - z * 15 * s, y); const q = (u, f) => [m + z * u * s, y + g * f]; b.bezierCurveTo(...q(-9, 0.3), ...q(-34, 0.3), ...q(-34, 0.64)); b.bezierCurveTo(...q(-34, 1.08), ...q(34, 1.08), ...q(34, 0.64)); b.bezierCurveTo(...q(34, 0.3), ...q(9, 0.3), ...q(15, 0)); b.lineTo(at((z > 0 ? k + 1 : k) * w, y), y); };
  const hochk = (i, k, d, z) => { const y0 = ys[i], y1 = ys[i + 1], ym = (y0 + y1) / 2 - 3, s = kAt(ym) * 1.35, x = at(k * w, ym), q = (y1 - y0) * 0.15 * z; b.lineTo(at(k * w, ym - q), ym - q); b.bezierCurveTo(x + d * 10 * s, ym - q * 2.1, x + d * 40 * s, ym - q * 1.6, x + d * 40 * s, ym); b.bezierCurveTo(x + d * 40 * s, ym + q * 1.6, x + d * 10 * s, ym + q * 2.1, at(k * w, ym + q), ym + q); };
  for (let i = 0; i < ys.length - 1; i++) for (let k = -5; k < n + 5; k++) if ((i + k) & 1) { b.beginPath(); quer(i, k, 1, 1); hochk(i, k + 1, -1, 1); quer(i + 1, k, -1, -1); hochk(i, k, 1, -1); b.closePath(); b.fillStyle = C2; b.fill(); b.lineWidth = 2.5; b.strokeStyle = "rgba(38,12,58,.3)"; b.stroke(); }
  b.lineWidth = 3; b.strokeStyle = "rgba(255,190,232,.13)"; b.beginPath(); for (let i = 1; i < ys.length - 1; i++) for (let k = -5; k < n + 5; k++) { b.moveTo(at(k * w + 6, ys[i] + 3), ys[i] + 3); quer(i, k, (i + k) & 1 ? 1 : -1, 1); } b.save(); b.translate(0, 3); b.stroke(); b.restore();
  // Lampenschein, lange Schatten von der Lampe weg, Mondfenster mit vier Scheiben
  b.fillStyle = "rgba(255,176,92,.075)"; for (const [rx, ry] of [[540, 122], [490, 108], [440, 94], [380, 80], [310, 64]]) { b.beginPath(); b.ellipse(LX, FT + 34, rx, ry, 0, 0, TAU); b.fill(); }
  b.fillStyle = "rgba(34,10,62,.28)";
  for (const p of [[[M - 250, FT], [M + 250, FT], [M - 20, 452], [M - 250, 474], [M - 420, 430]], [[1190, FT], [1270, FT], [1090, 404], [1010, 404]], [[1500, FT], [1590, FT], [1740, 420], [1660, 430]]]) { b.beginPath(); b.moveTo(...p[0]); for (let i = 1; i < p.length; i++) { const q = p[i], z = p[i + 1] || q; b.quadraticCurveTo(q[0], q[1], (q[0] + z[0]) / 2, (q[1] + z[1]) / 2); } b.fill(); }
  b.save(); b.translate(...MOND); b.transform(1, 0, -0.1, 0.34, 0, 0); glow(b, 0, 0, 260, "130,180,255", 0.4);
  for (const [g, a] of [[9, 0.14], [4, 0.18], [0, 0.32]]) for (const u of [-1, 1]) for (const v of [-1, 1]) { b.fillStyle = `rgba(140,205,255,${a})`; b.beginPath(); b.moveTo(u * (12 - g), v * (22 - g)); b.arc(0, 0, 150 + g, u > 0 ? v * (22 - g) / 150 : Math.PI - v * (22 - g) / 150, v * (Math.PI / 2) - u * v * (12 - g) / 150, u * v < 0); b.closePath(); b.fill(); }
  b.restore();
  b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(30,12,70,.5)"], [1, "rgba(30,12,70,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 60); b.restore();
  L.fieldLines(b, "rgba(255,236,246,.7)", R);
  b.fillStyle = "#4a2358"; b.fillRect(R.x0, FT - 6, R.x1 - R.x0, 8);
  L.front(b, R, "", "#2a1040", "", true);
}
/** Ganz vorn: Buntstift mit Kritzelspur links, Radiergummi und Murmel rechts, ein loses Puzzleteil neben seiner Lücke */
function vorn(b) {
  const col = "#ffc62e", hell = "#ffe48a";
  b.save(); b.translate(-40, 700); b.globalAlpha = 0.6; b.strokeStyle = col; b.lineWidth = 7; b.beginPath(); b.moveTo(278, -12); for (let k = 0; k <= 40; k++) b.lineTo(284 + k * 4.4 + Math.sin(k * 0.62) * 13, -8 - Math.cos(k * 0.62) * 13); b.stroke(); b.globalAlpha = 1;
  b.rotate(-0.045); shape(b, box(-200, -23, 402, 46, 4), lin(b, -23, 23, [[0, hell], [0.34, hell], [0.36, col], [0.68, col], [0.7, shade(col, -0.22)], [1, shade(col, -0.22)]]), INK, 5);
  shape(b, c => { c.moveTo(202, -23); c.lineTo(278, 0); c.lineTo(202, 23); c.quadraticCurveTo(214, 14, 202, 8); c.quadraticCurveTo(216, 0, 202, -8); c.quadraticCurveTo(214, -14, 202, -23); c.closePath(); }, "#ffe2b4", INK, 5); shape(b, poly([[254, -8], [280, 0], [254, 8]]), col, INK, 3); b.restore();
  b.save(); b.translate(W - 84, 696); b.rotate(0.07); shape(b, box(-92, -28, 220, 60, [16, 6, 6, 16]), "#ff9fb0", INK, 5); inside(b, box(-92, -28, 220, 60, [16, 6, 6, 16]), () => { b.fillStyle = "rgba(255,255,255,.45)"; b.fillRect(-92, -24, 220, 10); b.fillStyle = "rgba(120,30,80,.25)"; b.fillRect(-92, 14, 220, 20); }); shape(b, box(-22, -31, 150, 66, 5), "#3a7fd6", INK, 5); b.fillStyle = "#8fc0ff"; b.fillRect(-19, -26, 144, 9); b.fillStyle = "#fff4d8"; stern(b, 17, 30, 5); b.restore();
  b.fillStyle = "#ff9fb0"; for (const [x, y, r] of [[-206, 712, 5], [-196, 700, 3], [-222, 704, 3.5]]) punkt(b, W + x, y, r);
  b.fillStyle = "rgba(20,8,50,.4)"; b.beginPath(); b.ellipse(W - 276, 711, 32, 8, 0, 0, TAU); b.fill(); shape(b, ell(W - 282, 688, 25), lin(b, 662, 714, [[0, "#8df0e4"], [1, "#1794a8"]]), INK, 5); b.strokeStyle = "#ffcf3a"; b.lineWidth = 7; b.beginPath(); b.arc(W - 270, 704, 24, 3.5, 5); b.stroke(); b.fillStyle = "#fff"; punkt(b, W - 291, 679, 5);
  const p = c => { c.moveTo(-44, -30); c.lineTo(-11, -30); c.bezierCurveTo(-26, -52, 26, -52, 11, -30); c.lineTo(44, -30); c.lineTo(44, -9); c.bezierCurveTo(66, -22, 66, 22, 44, 9); c.lineTo(44, 30); c.lineTo(11, 30); c.bezierCurveTo(26, 10, -26, 10, -11, 30); c.lineTo(-44, 30); c.closePath(); };
  for (const [x, a, luecke] of [[M - 330, 0, 1], [M - 206, 0.42, 0]]) { b.save(); b.translate(x, 694); b.transform(1, 0, 0, 0.6, 0, 0); b.rotate(a); if (luecke) { shape(b, p, "#35194d", INK, 5); inside(b, p, () => { b.translate(0, 12); shape(b, p, "#4c2560", null); }); } else { b.save(); b.translate(0, 13); shape(b, p, "#6a2f5e", INK, 6); b.restore(); shape(b, p, "#c465a8", INK, 6); b.fillStyle = "rgba(255,255,255,.3)"; b.fillRect(-38, -25, 76, 6); } b.restore(); }
}
// ---------- Kleine Formen ----------
const punkt = (b, x, y, r) => { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); };
const stern = (b, r, x = 0, y = 0, rot = 0) => { b.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; b.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } b.closePath(); b.fill(); };
const mond = (b, r) => { b.beginPath(); b.arc(0, 0, r, 0.7, TAU - 0.7); b.quadraticCurveTo(-r * 0.3, 0, r * 0.76, r * 0.64); b.fill(); };
const herz = (b, r) => { b.beginPath(); b.moveTo(0, r); b.bezierCurveTo(-r * 1.7, -r * 0.2, -r * 0.7, -r * 1.4, 0, -r * 0.45); b.bezierCurveTo(r * 0.7, -r * 1.4, r * 1.7, -r * 0.2, 0, r); b.fill(); };
const kreis = (b, r) => punkt(b, 0, 0, r);
const klotz = (b, x, y, w, h, col, sym, ink = NA) => {
  shape(b, box(x, y, w, h, 7), linX(b, x, x + w, [[0, shade(col, -0.12)], [0.4, col], [1, shade(col, 0.1)]]), ink, ink === NA ? 3.5 : 5); b.fillStyle = "rgba(255,255,255,.25)"; b.fillRect(x + 6, y + 5, w - 12, 6);
  if (sym) { b.save(); b.translate(x + w / 2, y + h / 2 + 3); shape(b, box(-w * 0.31, -h * 0.31, w * 0.62, h * 0.62, 6), "rgba(18,22,74,.2)", null); b.fillStyle = shade(col, 0.32); sym(b, w * 0.2); b.restore(); }
};
const bogen = (x, y, w, h, r) => c => { c.moveTo(x, y); c.lineTo(x, y - h); c.lineTo(x + w, y - h); c.lineTo(x + w, y); c.lineTo(x + w / 2 + r, y); c.arc(x + w / 2, y, r, 0, Math.PI, true); c.closePath(); };
const LEUCHT = [[520, -170, 15], [600, 20, 10], [470, 30, 12], [1300, -170, 13], [1230, -206, 9], [1480, -60, 12], [60, 40, 11], [30, -140, 14], [1690, -70, 13], [1480, -180, 9], [-120, -120, 12], [1900, -160, 14]];
/** Ein Blatt mit weißem Rand außen: Kennzeichen für feste Teile */
const fest = (c, key, r, draw) => blit(c, layer("kz-w-" + key, ...r, b => {
  const T = b.getTransform(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, q = 7 * T.a; b.setTransform(T.a, 0, 0, T.d, T.e + Math.cos(a) * q, T.f + Math.sin(a) * q); draw(b); } b.setTransform(T);
  b.globalCompositeOperation = "source-in"; b.fillStyle = "#fff"; b.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); b.globalCompositeOperation = "source-over"; draw(b);
}));
/** Dasselbe Teil als ruhende Kulisse: ohne Rand, im Nachtton */
const matt = (c, key, r, draw) => blit(c, layer("kz-m-" + key, ...r, b => { draw(b); b.globalCompositeOperation = "source-atop"; b.fillStyle = "rgba(52,44,112,.42)"; b.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); }));
/** fest und matt überblendet, k = 1 fest */
function weckt(c, key, k, r, draw) { if (k < 1) matt(c, key, r, draw); if (k > 0) { c.globalAlpha = k; fest(c, key, r, draw); c.globalAlpha = 1; } }
/** Roter Pfeil mit weißem Rand: hier bewegt sich gleich etwas hin. rot = 0 zeigt nach rechts */
function pfeil(c, x, y, rot, a, gr = 1) {
  if (a <= 0) return; const w = S.calm ? 0 : Math.sin(S.t * 11) * 6;
  c.save(); c.translate(x + Math.cos(rot) * w, y + Math.sin(rot) * w); c.rotate(rot); c.scale(gr, gr); c.globalAlpha = a;
  fest(c, "pfeil", [-42, -42, 42, 42], b => shape(b, poly([[-28, -11], [0, -11], [0, -27], [30, 0], [0, 27], [0, 11], [-28, 11]]), "#ff3b4e", INK, 5)); c.restore();
}
const MURMEL = ["#ffcf3a", "#ff5a4a", "#4fd0e8", "#8fdc6a"];
const murmel = (c, x, y, i, r = 13) => male(c, "murmel" + i + r, [-24, -24, 24, 24], b => { shape(b, ell(0, 0, r), MURMEL[i], INK, 3.5); b.strokeStyle = "rgba(255,255,255,.75)"; b.lineWidth = r * 0.28; b.beginPath(); b.arc(r * 0.5, r * 0.7, r * 0.9, 3.5, 5); b.stroke(); b.fillStyle = "#fff"; punkt(b, -r * 0.35, -r * 0.42, r * 0.24); }, x, y);
const wolke = (c, x, y, r, a) => { const l = layer("kz-wolke", -24, -24, 24, 24, b => { shape(b, ell(0, 0, 20), "#f4f2ff", NA, 3.5); b.fillStyle = "rgba(140,140,215,.4)"; punkt(b, 4, 6, 13); b.fillStyle = "#f4f2ff"; punkt(b, 0, 1, 13.5); }); c.globalAlpha = a; c.drawImage(l.cv, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };

// ---------- Randspielzeug ----------
const BX = 22, BAHN = [[414, 118, 92, 152], [80, 202, 408, 238]], GX = BX + 440;
function burg(b) { // Bauklotz-Burg mit Murmelbahn: hier läuft die Kettenreaktion
  b.save(); b.translate(BX, 0);
  klotz(b, 92, 258, 74, 74, "#4d78b8", stern); klotz(b, 166, 258, 74, 74, "#a8655c"); klotz(b, 240, 258, 74, 74, "#6a62ad", mond); klotz(b, 314, 258, 92, 74, "#46877f", herz);
  klotz(b, 110, 184, 62, 74, "#ad8850"); shape(b, bogen(172, 258, 158, 74, 45), "#96557c", NA, 3.5); klotz(b, 330, 184, 62, 74, "#4d78b8", kreis);
  klotz(b, 118, 150, 60, 34, "#46877f"); klotz(b, 324, 110, 62, 74, "#ad8850", stern);
  shape(b, poly([[110, 150], [148, 104], [186, 150]]), "#a35560", NA, 3.5); if (!flach) shape(b, poly([[317, 110], [355, 62], [393, 110]]), "#4d78b8", NA, 3.5);
  b.globalCompositeOperation = "source-atop"; b.fillStyle = "rgba(40,62,130,.24)"; b.fillRect(60, 40, 440, 300); b.globalCompositeOperation = "source-over";
  for (const [x0, y0, x1, y1] of BAHN) { b.lineCap = "round"; b.strokeStyle = NA; b.lineWidth = 22; b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke(); b.strokeStyle = "#ffd596"; b.lineWidth = 14; b.stroke(); b.strokeStyle = "rgba(168,92,48,.75)"; b.lineWidth = 4; b.stroke(); }
  b.strokeStyle = NA; b.lineWidth = 14; b.beginPath(); b.moveTo(476, 330); b.lineTo(476, 206); b.quadraticCurveTo(474, 190, 440, 192); b.stroke(); b.strokeStyle = "#e6bd84"; b.lineWidth = 6; b.stroke(); // Galgen der Glocke
  b.restore();
}
/** Die Murmel läuft vor jeder Ankündigung durch die Burg und schlägt die Glocke an: gelb = Schlummi, rot = Zug oder Klötze */
function kette(c) {
  const P = [[398, 97], [96, 129], [86, 180], [404, 214], [428, 224]]; let laut = 9;
  for (let i = 0; i < 2; i++) murmel(c, BX + 398 - i * 33, 97 + i * 3.6, 2 + i, 16);
  S.st.obs.forEach((o, i) => {
    if (i > 1 || !o.u) return; const r = takt(o).rest - WARN; if (r <= 0) { laut = Math.min(laut, -r); return; } if (r > KETTE) return;
    const z = (1 - r / KETTE) * 2.6, k = z < 1.1 ? 0 : z < 1.35 ? 1 : z < 2.45 ? 2 : 3, f = k === 0 ? (z / 1.1) ** 1.3 : k === 1 ? (z - 1.1) / 0.25 : k === 2 ? ((z - 1.35) / 1.1) ** 1.2 : (z - 2.45) / 0.15; murmel(c, BX + mix(P[k][0], P[k + 1][0], f), mix(P[k][1], P[k + 1][1], f), i, 19);
  });
  const sw = S.goalT < 3 ? Math.sin(S.t * 14) * 0.4 : laut < 1.3 ? Math.sin(laut * 20) * Math.exp(-laut * 2) * 0.7 : 0;
  if (laut < 0.6) { // zwei Schwingbögen je Seite und ein Sternchen
    const a = 1 - laut / 0.6; c.strokeStyle = c.fillStyle = `rgba(255,236,150,${a})`; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); for (const r of [44, 62]) for (const w of [0, Math.PI]) { const q = r + laut * 40; c.moveTo(GX + Math.cos(w - 0.6) * q, 224 + Math.sin(w - 0.6) * q); c.arc(GX, 224, q, w - 0.6, w + 0.6); } c.stroke();
    stern(c, 17, GX + 4, 168 - laut * 50, laut * 3);
  }
  c.save(); c.translate(GX, 194); c.rotate(sw); male(c, "glocke", [-34, -8, 34, 66], b => { shape(b, ell(0, 50, 9), "#b3703a", NA, 4); shape(b, q => { q.moveTo(-28, 48); q.quadraticCurveTo(-17, 36, -17, 20); q.quadraticCurveTo(-16, 2, 0, 2); q.quadraticCurveTo(16, 2, 17, 20); q.quadraticCurveTo(17, 36, 28, 48); q.closePath(); }, linX(b, -28, 28, [[0, "#c98f33"], [0.4, "#ffd95e"], [1, "#e8a83e"]]), NA, 4); b.strokeStyle = "rgba(255,255,255,.85)"; b.lineWidth = 5; b.beginPath(); b.moveTo(-8, 14); b.quadraticCurveTo(-9, 28, -13, 38); b.stroke(); }); c.restore();
}
const LX = 1372, LY = FT + 8, SCHIRM = c => { c.moveTo(LX - 46, LY - 316); c.lineTo(LX + 46, LY - 316); c.lineTo(LX + 92, LY - 194); c.quadraticCurveTo(LX, LY - 172, LX - 92, LY - 194); c.closePath(); };
function lampe(b) { // Leselampe auf Büchern
  const x = LX, y = LY; b.fillStyle = "rgba(20,14,60,.4)"; b.beginPath(); b.ellipse(x - 8, y, 112, 12, 0, 0, TAU); b.fill();
  for (const [dx, dy, w, h, col] of [[-96, -40, 188, 40, "#7d56a2"], [-80, -76, 168, 36, "#46867f"], [-92, -108, 160, 32, "#b56b50"]]) { shape(b, box(x + dx, y + dy, w, h, 7), col, NA, 5); b.fillStyle = "#ecd9ba"; b.fillRect(x + dx + w - 26, y + dy + 8, 22, h - 16); b.fillStyle = "rgba(255,230,170,.5)"; b.fillRect(x + dx + 18, y + dy + 4, 8, h - 8); }
  shape(b, box(x - 42, y - 122, 84, 16, 7), "#e2b25c", NA, 5); shape(b, box(x - 8, y - 200, 16, 82, 6), "#e2b25c", NA, 5);
  glow(b, x, y - 250, 220, "255,196,100", 0.55); schirm(b, "#ffb257", "#ffe39a", "#fff3c0");
}
function schirm(b, oben, unten, st) { shape(b, SCHIRM, lin(b, LY - 316, LY - 180, [[0, oben], [1, unten]]), NA, 6); inside(b, SCHIRM, () => { b.fillStyle = st; for (const [dx, dy, r] of [[-28, -236, 15], [30, -222, 18], [6, -282, 11]]) stern(b, r, LX + dx, LY + dy); }); }
/** Bei Toren wechselt die Lampe weich in die Farbe des Schützen */
function lampenfarbe(c, a, i) {
  if (a <= 0) return; c.globalAlpha = a; const [o, u, s] = i ? ["#24b5dc", "#a9f4ff", "#effdff"] : ["#ff6a1c", "#ffc27a", "#fff0d8"];
  male(c, "lampe" + i, [LX - 230, LY - 480, LX + 230, LY - 20], b => { glow(b, LX, LY - 250, 225, TEAM[i], 0.75); schirm(b, o, u, s); }); c.globalAlpha = 1;
}
/** Lichterkette am oberen Bildrand links und rechts der Anzeige; bei Toren läuft eine langsame Welle in der Farbe des Schützen */
const KETTEN = [[-240, 560], [W - 560, W + 240]].map(([a, z]) => Array.from({ length: 21 }, (_, k) => [mix(a, z, k / 20), 4 + Math.abs(Math.sin(k / 20 * TAU)) * 24]));
const birne = (b, x, y, rgb) => { glow(b, x, y + 15, 38, rgb, 0.42); shape(b, box(x - 4, y, 8, 8, 2), "#26336e", null); shape(b, ell(x, y + 16, 8, 10.5), `rgb(${rgb})`, "#0f1842", 3); b.fillStyle = "rgba(255,255,255,.5)"; punkt(b, x - 2.5, y + 12, 2.2); };
function lichter(c, a, i) {
  const dy = S.V.y0, r = [-290, -40, W + 290, 100], jede = f => KETTEN.forEach(q => q.forEach(([x, y], k) => k % 2 && f(x, y, k >> 1)));
  male(c, "lichter", r, b => { b.strokeStyle = "#0f1842"; b.lineWidth = 4; for (const q of KETTEN) { b.beginPath(); q.forEach(([x, y]) => b.lineTo(x, y)); b.stroke(); } jede((x, y, k) => birne(b, x, y, ["232,178,84", "226,116,96", "104,190,172"][k % 3])); }, 0, dy);
  if (a > 0) for (const g of [0, 1]) { c.globalAlpha = a * clamp(0.65 + 0.6 * Math.sin(S.goalT * 2.6 + g * Math.PI), 0, 1); male(c, "lichter" + g + i, r, b => jede((x, y, k) => k % 2 === g && birne(b, x, y, TEAM[i])), 0, dy); } c.globalAlpha = 1;
}
/** Papprakete: zündet mit dem Tor, steigt über den Bildrand und schwebt am Spielzeugfallschirm zurück auf ihren Platz */
function rakete(c, g) {
  const x = 1566, y = FT + 8, ruhig = S.calm || g > 5.2, u = ruhig ? 0 : clamp((g - 0.5) / 1.5, 0, 1), heim = !ruhig && g > 2.6, h = heim ? 1 - smooth((g - 2.6) / 2.4) : 0;
  const px = heim ? x + Math.sin(g * 3) * 22 * h : x - 90 * u * u, py = heim ? y - 660 * h : y - 820 * u ** 1.8, rot = heim ? Math.sin(g * 3) * 0.12 * h : -0.16 * smooth(u * 2);
  if (!ruhig && !heim && u > 0) for (let k = 1; k < 8; k++) { const w = u - k * 0.05; if (w < 0) break; wolke(c, x - 90 * w * w + (k % 2 ? 9 : -9), y - 820 * w ** 1.8, 16 + k * 2.6, 1 - k / 9); }
  if (py > -480) {
    c.save(); c.translate(px + (!ruhig && g < 0.5 ? Math.sin(g * 60) * 3 : 0), py); c.rotate(rot);
    if (h > 0) male(c, "schirmchen", [-104, -440, 104, -240], b => { b.strokeStyle = NA; b.lineWidth = 4; b.beginPath(); for (const d of [-90, -32, 32, 90]) { b.moveTo(d, -340); b.lineTo(0, -246); } b.stroke(); const p = q => { q.moveTo(-94, -340); q.bezierCurveTo(-90, -462, 90, -462, 94, -340); for (let k = 0; k < 3; k++) q.quadraticCurveTo(62.7 - k * 62.7, -364, 31.3 - k * 62.7, -340); q.closePath(); }; shape(b, p, "#ff5a4a", NA, 6); inside(b, p, () => { b.fillStyle = "#ffe9c4"; b.beginPath(); b.ellipse(0, -340, 31, 110, 0, 0, TAU); b.fill(); }); shape(b, p, null, NA, 6); });
    if (u > 0 && !heim) shape(c, q => { q.moveTo(-22, -22); q.quadraticCurveTo(-18, 26, 0, 58 + Math.sin(S.t * 17) * 8); q.quadraticCurveTo(18, 26, 22, -22); q.closePath(); }, "#ffc83a", NA, 5);
    male(c, "rakete", [-90, -262, 90, 14], b => {
      b.scale(0.62, 0.62); const p = q => { q.moveTo(-50, -30); q.bezierCurveTo(-96, -200, -50, -340, 0, -400); q.bezierCurveTo(50, -340, 96, -200, 50, -30); q.closePath(); };
      for (const d of [-1, 1]) shape(b, q => { q.moveTo(d * 46, -150); q.quadraticCurveTo(d * 120, -90, d * 104, -2); q.lineTo(d * 44, -44); q.closePath(); }, d < 0 ? "#f0584a" : "#b8405a", NA, 8);
      shape(b, p, linX(b, -80, 80, [[0, "#ffdc9c"], [0.4, "#efdccb"], [1, "#9a90be"]]), NA, 8); inside(b, p, () => { b.fillStyle = linX(b, -60, 60, [[0, "#ff7a56"], [1, "#c8405a"]]); b.fillRect(-90, -410, 180, 104); b.fillStyle = "#ffc845"; b.fillRect(-90, -100, 180, 24); b.fillStyle = "rgba(255,224,150,.75)"; b.fillRect(-64, -340, 15, 300); });
      shape(b, ell(0, -226, 38), "#ffc845", NA, 7); shape(b, ell(0, -226, 24), "#7cc4dc", NA, 5); shape(b, box(-40, -34, 80, 26, 6), "#4b5596", NA, 7);
    }); c.restore();
  }
  if (!ruhig && g < 2.4) for (let k = 0; k < 7; k++) { const q = clamp(g / 0.6 - k * 0.12, 0, 1), d = (k - 3) / 3; wolke(c, x + d * 96 * q, y - 6 - (1 - d * d) * 26 * q, (22 + (k % 3) * 8) * q + Math.sin(g * 5 + k) * 2, clamp((2.4 - g) * 2, 0, 1)); }
}
/** Zwei Wollmäuse neben dem Elefanten: ducken sich vor dem Ball, schauen dem Zug nach und hüpfen bei Toren */
function wollmaeuse(c, bx, by, g) {
  const Z = S.st.obs.find(o => o.t === "kz-zug"), z = Z?.u && zug(Z), [zx, zy] = z && z.da ? [wagenX(z, 0), G] : [bx, by], up = Math.min(1, jubel());
  for (const [i, x0, r] of [[0, M - 356, 34], [1, M + 352, 30]]) {
    const x = x0 + (i ? 44 : -30) * up, y = FT - 18, nah = clamp(1.4 - Math.hypot(bx - x, by - y) / 220, 0, 1) * (1 - up), hop = S.calm || g > JUB ? 0 : Math.abs(Math.sin(S.t * 6 + i)) * 58 * up, dx = clamp((zx - x) / 200, -1, 1) * 4.4, dy = clamp((zy - y) / 200, -1, 1) * 4.4;
    c.save(); c.translate(x, y + r - hop); c.scale(1 + nah * 0.2, 1 - nah * 0.38); c.translate(0, -r);
    male(c, "maus" + i, [-50, -50, 50, 50], b => { const f = q => { for (let k = 0; k <= 26; k++) { const a = k / 26 * TAU, s = r + (k % 2 ? 9 : 0); q.lineTo(Math.cos(a) * s, Math.sin(a) * s * 0.9); } q.closePath(); }; shape(b, f, i ? "#ffdc6e" : "#86e6c2", NA, 4.5); b.fillStyle = "rgba(255,255,255,.35)"; punkt(b, -6, -11, r * 0.55); for (const d of [-1, 1]) shape(b, ell(d * 12, -4, 11), "#fffaf0", NA, 3); b.strokeStyle = NA; b.lineWidth = 3.5; b.beginPath(); b.arc(0, 10, 6.5, 0.3, Math.PI - 0.3); b.stroke(); });
    c.fillStyle = NA; c.beginPath(); for (const d of [-12, 12]) { c.moveTo(d + dx + 5, dy - 4); c.arc(d + dx, dy - 4, 5, 0, TAU); } c.fill(); c.restore();
  }
}
// ---------- Schlummi, der Plüschelefant ----------
const E1 = "#a4c1f2", E2 = "#7f9fdf", E3 = "#5674bf", EL = "#1b2a66";
/** Mondlicht an der Kante bei xa, warmes Gegenlicht der Lampe an der Kante bei xb */
const kante = (b, p, xa, xb, kalt = 0.5, warm = 1, lw = 24) => inside(b, p, () => { b.lineWidth = lw; b.setLineDash([]); b.strokeStyle = linX(b, xa, xb, [[0, `rgba(205,232,255,${kalt})`], [0.28, "rgba(205,232,255,0)"], [0.66, "rgba(255,176,92,0)"], [1, `rgba(255,186,104,${warm})`]]); b.beginPath(); p(b); b.stroke(); });
const naht = (b, a = 0.5) => { b.setLineDash([12, 9]); b.lineWidth = 4; b.strokeStyle = `rgba(255,255,255,${a})`; };
/** Rüssel entlang einer Bézierkurve, vorn w0, hinten w1 breit, runde Spitze. Um die Wurzel (rx, ry) laufen Kontur und Fläche in die Stirn aus; rosa blendet die helle Unterseite auf der Seite m ein */
const RU = "#a3c1f8", RN = 16;
function schlauch(c, [p0, p1, p2, p3], w0, w1, rx, ry, m, rosa) {
  const l = [], r = []; let ta = 0;
  for (let i = 0; i <= RN; i++) {
    const k = i / RN, j = 1 - k, a = j * j * j, b = 3 * j * j * k, d = 3 * j * k * k, e = k * k * k, x = a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], y = a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1];
    const tx = j * j * (p1[0] - p0[0]) + 2 * j * k * (p2[0] - p1[0]) + k * k * (p3[0] - p2[0]), ty = j * j * (p1[1] - p0[1]) + 2 * j * k * (p2[1] - p1[1]) + k * k * (p3[1] - p2[1]), q = Math.hypot(tx, ty) || 1, w = mix(w0, w1, k) / 2;
    l.push([x - ty / q * w, y + tx / q * w]); r.push([x + ty / q * w, y - tx / q * w]); ta = Math.atan2(ty, tx);
  }
  const wurzel = (rgb, a) => { const g = c.createRadialGradient(rx, ry, 26, rx, ry, 64); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`); return g; };
  const strich = (a, e, k, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let n = a; n <= e; n++) c.lineTo(mix(l[n][0], r[n][0], k), mix(l[n][1], r[n][1], k)); c.stroke(); };
  c.lineCap = c.lineJoin = "round"; c.save(); c.translate(5, 15); strich(6, RN, 0.5, "rgba(27,42,102,.3)", w1 + 10); c.restore();
  c.beginPath(); for (let i = 0; i <= RN; i++) c.lineTo(l[i][0], l[i][1]); c.arc(p3[0], p3[1], w1 / 2, ta + Math.PI / 2, ta - Math.PI / 2, true); for (let i = RN; i >= 0; i--) c.lineTo(r[i][0], r[i][1]);
  c.strokeStyle = wurzel("27,42,102", 1); c.lineWidth = 12; c.stroke(); c.fillStyle = wurzel("163,193,248", 1); c.fill();
  if (rosa > 0.1) strich(4, RN, m, `rgba(249,179,192,${rosa})`, 11); else strich(4, RN, 0.93, "rgba(255,186,104,.85)", 6);
  c.strokeStyle = "rgba(27,42,102,.4)"; c.lineWidth = 4; c.beginPath(); for (let n = 5; n < RN; n += 2) { const [a, e] = m > 0.5 ? [0.06, 0.5] : [0.5, 0.94]; c.moveTo(mix(l[n][0], r[n][0], a), mix(l[n][1], r[n][1], a)); c.lineTo(mix(l[n][0], r[n][0], e), mix(l[n][1], r[n][1], e)); } c.stroke();
}
const ohrPfad = c => { c.moveTo(26, -92); c.bezierCurveTo(-40, -196, -262, -188, -288, -42); c.bezierCurveTo(-304, 84, -214, 196, -104, 172); c.bezierCurveTo(-34, 156, 6, 104, 26, 62); c.closePath(); };
function ohr(b, d) {
  if (d > 0) b.scale(-1, 1);
  shape(b, ohrPfad, lin(b, -180, 180, [[0, E1], [0.6, E2], [1, E3]]), EL, 7); kante(b, ohrPfad, d < 0 ? -296 : 900, d < 0 ? 900 : -296, 0.7, 1);
  b.save(); b.translate(-26, 0); b.scale(0.76, 0.78); b.beginPath(); ohrPfad(b); b.fillStyle = d < 0 ? "#d98fb4" : "#e998a6"; b.fill(); b.clip(); b.fillStyle = "rgba(255,236,240,.45)"; for (let i = 0; i < 9; i++) for (let k = 0; k < 9; k++) punkt(b, -300 + i * 42 + (k % 2) * 21, -180 + k * 44, 6);
  b.fillStyle = linX(b, -140, 20, [[0, "rgba(90,40,130,0)"], [0.75, "rgba(90,40,130,.45)"], [1, "rgba(90,40,130,.5)"]]); b.fillRect(-140, -200, 180, 420); b.restore();
  b.save(); b.translate(-26, 0); b.scale(0.82, 0.84); naht(b, 0.6); b.beginPath(); ohrPfad(b); b.stroke(); b.restore();
  if (d > 0) { b.translate(-226, 96); b.rotate(-0.4); b.setLineDash([]); shape(b, box(-36, -32, 72, 64, 8), "#e6b45a", EL, 4); b.strokeStyle = "rgba(255,255,255,.55)"; b.lineWidth = 7; b.beginPath(); for (const o of [-14, 12]) { b.moveTo(o, -30); b.lineTo(o, 30); b.moveTo(-34, o); b.lineTo(34, o); } b.stroke(); b.strokeStyle = EL; b.lineWidth = 4; b.beginPath(); for (const o of [-22, 0, 22]) for (const e of [-1, 1]) { b.moveTo(o, e * 26); b.lineTo(o, e * 39); b.moveTo(e * 30, o); b.lineTo(e * 43, o); } b.stroke(); }
}
function koerper(b) {
  const x = M, y = FT; b.fillStyle = "rgba(20,10,50,.55)"; b.beginPath(); b.ellipse(x - 14, y + 8, 356, 21, 0, 0, TAU); b.fill();
  for (const d of [-1, 1]) { const q = ell(x + d * 176, y - 46, 96, 62, d * 0.2); shape(b, q, lin(b, y - 110, y, [[0, E2], [1, E3]]), EL, 7); kante(b, q, x - 280, x + 280, 0.4, 0.9); }
  const p = c => { c.moveTo(x - 226, y + 6); c.bezierCurveTo(x - 246, y - 110, x - 176, y - 200, x, y - 200); c.bezierCurveTo(x + 176, y - 200, x + 246, y - 110, x + 226, y + 6); c.closePath(); };
  shape(b, p, lin(b, y - 190, y, [[0, "#3d549c"], [0.45, "#6f90d4"], [1, E3]]), EL, 7); kante(b, p, x - 240, x + 240, 0.4, 0.9);
  inside(b, p, () => { b.fillStyle = lin(b, y - 126, y, [[0, "#7f93cf"], [0.4, "#cdd8f5"], [0.75, "#b4c3ea"], [1, "#7f97d4"]]); b.beginPath(); b.ellipse(x, y - 6, 134, 124, 0, 0, TAU); b.fill(); }); naht(b, 0.6); b.beginPath(); b.ellipse(x, y - 6, 119, 111, 0, Math.PI, TAU); b.moveTo(x, y - 116); b.lineTo(x, y); b.stroke();
}
function fuss(b, d) { // Plüschfuß, Sohle nach vorn
  b.scale(1.1, 1.1); const p = ell(0, 0, 72, 66); shape(b, p, linX(b, -76, 76, d < 0 ? [[0, E1], [1, E3]] : [[0, E3], [1, E1]]), EL, 7); kante(b, p, d < 0 ? -72 : -400, d < 0 ? 400 : 72, 0.6, 1, 20);
  shape(b, ell(0, 4, 50, 45), d < 0 ? "#d98fb4" : "#e998a6", null); naht(b, 0.65); b.beginPath(); b.ellipse(0, 4, 43, 38, 0, 0, TAU); b.stroke(); b.setLineDash([]); b.fillStyle = "#f8d3da"; b.translate(0, 5); (d < 0 ? herz : stern)(b, d < 0 ? 17 : 22);
}
function kopf(b) {
  const p = c => { c.moveTo(0, -158); c.bezierCurveTo(110, -158, 172, -84, 168, 6); c.bezierCurveTo(166, 92, 104, 136, 0, 136); c.bezierCurveTo(-104, 136, -166, 92, -168, 6); c.bezierCurveTo(-172, -84, -110, -158, 0, -158); c.closePath(); };
  shape(b, p, lin(b, -158, 136, [[0, "#b8cff7"], [0.45, "#95b4ed"], [1, E2]]), EL, 7); kante(b, p, -170, 170, 0.6, 1, 28);
  b.fillStyle = "rgba(240,130,150,.6)"; for (const d of [-1, 1]) { b.beginPath(); b.ellipse(d * 114, 50, 29, 20, 0, 0, TAU); b.fill(); } naht(b); b.beginPath(); b.moveTo(0, -80); b.lineTo(0, -46); b.stroke();
}
const bund = b => { const q = () => { b.beginPath(); b.moveTo(-108, -104); b.quadraticCurveTo(0, -164, 108, -104); b.stroke(); }; b.strokeStyle = EL; b.lineWidth = 48; q(); b.strokeStyle = "#f3e4d2"; b.lineWidth = 35; q(); b.strokeStyle = "rgba(170,130,160,.4)"; b.lineWidth = 4; for (let k = -4; k <= 4; k++) { b.beginPath(); b.moveTo(k * 23, -136 + k * k * 1.8); b.lineTo(k * 24 + 3, -122 + k * k * 1.8); b.stroke(); } };
const zipfel = () => (flach ? [306, -8] : [214, -66]);
/** Zipfelmütze: gestreifter Schlauch, der sich zum Bommel verjüngt */
function muetze(b) {
  const [p0, p1, p2, p3] = flach ? [[0, -98], [24, -160], [262, -186], zipfel()] : [[0, -104], [2, -206], [176, -226], zipfel()], w0 = flach ? 196 : 226, N = 24, l = [], r = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N, j = 1 - k, [x, y] = [0, 1].map(e => j * j * j * p0[e] + 3 * j * j * k * p1[e] + 3 * j * k * k * p2[e] + k * k * k * p3[e]), [tx, ty] = [0, 1].map(e => j * j * (p1[e] - p0[e]) + 2 * j * k * (p2[e] - p1[e]) + k * k * (p3[e] - p2[e])), q = Math.hypot(tx, ty), w = mix(w0, 26, k) / 2;
    l.push([x - ty / q * w, y + tx / q * w]); r.push([x + ty / q * w, y - tx / q * w]);
  }
  shape(b, poly([...l, ...[...r].reverse()]), "#d9505c", EL, 12); shape(b, poly([...l, ...[...r].reverse()]), "#d9505c", null);
  b.fillStyle = "#f0b9a4"; for (let k = 2; k < 22; k += 4) { b.beginPath(); poly([l[k], l[k + 2], r[k + 2], r[k]])(b); b.fill(); }
  b.strokeStyle = "rgba(255,190,110,.8)"; b.lineWidth = 7; b.beginPath(); for (let k = 10; k < 24; k++) b.lineTo(mix(l[k][0], r[k][0], 0.88), mix(l[k][1], r[k][1], 0.88)); b.stroke();
}
const AUGE = ell(0, 0, 32, 37);
let PFOTE = [];                                       // Lage der Vorderpfoten; malRinne zeichnet sie vor die Bahn
const pfote = (c, e) => male(c, "pfote" + e, [-46, -42, 46, 42], b => { const p = ell(0, 0, 37, 32); shape(b, p, lin(b, -32, 32, [[0, E1], [1, E2]]), EL, 6); kante(b, p, e < 0 ? -40 : -300, e < 0 ? 300 : 40, 0.6, 1, 14); for (const d of [-1, 0, 1]) shape(b, ell(d * 17, 18 - Math.abs(d) * 4, 7, 8), "#fbe3e6", EL, 3); }, ...PFOTE[e < 0 ? 0 : 1]);
/** Arm von der Schulter bis zur Pfote; Kontur und Fläche laufen an der Schulter weich in den Körper aus */
function arm(c, e, [x, y]) {
  const g = (rgb, a) => linX(c, M + e * 98, M + e * 192, [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},${a})`]]), weg = (dx, dy) => { c.beginPath(); c.moveTo(M + e * 118 + dx, 200 + dy); c.bezierCurveTo(M + e * 200 + dx, 190 + dy, M + e * 272 + dx, mix(216, y, 0.45) + dy, x + dx, y + dy); c.stroke(); };
  c.lineCap = "round"; for (const [rgb, a, lw, dx, dy] of [["27,42,102", 1, 72, 0, 0], ["127,159,223", 1, 60, 0, 0], e > 0 ? ["255,186,104", 0.8, 6, 21, -11] : ["205,226,255", 0.6, 6, -21, -11]]) { c.strokeStyle = g(rgb, a); c.lineWidth = lw; weg(dx, dy); }
}
let AUF = null;                                       // Haltung des laufenden Bilds für Körper und Kopf
/** Körper, Füße und Arme. Beim Tor lacht er unter dem Banner: Kinn am Boden, Pfoten trommeln (hoch 0). Ist das Banner weg, richtet er sich auf (hoch 1) */
function schlummi(c) {
  const { t, st, goalT: g, calm } = S, o = st.obs[0], H = lage(o), k = o.k, dip = nachwippen(o.hz), up = jubel(), hier = Math.min(1, up), hoch = calm ? 1 : smooth((g - 1.85) / 0.4), warn = H.warn * k, schwung = calm ? 0 : Math.sin(g * 6.5), bahn = o.t === "kz-rinne", hs = flach ? 0.66 : 0.88;
  const nx = clamp((st.b.x - M) / 900, -1, 1), ruhe = flach ? 154 : 98;
  AUF = { o, H, k, dip, up, hier, hoch, warn, schwung, bahn, hs, hx: M + nx * 12 + (flach ? (S.goalI ? 120 : -120) * hier * (1 - hoch) : 0), hy: mix(ruhe + Math.sin(t * 1.5) * 3 + (1 - k) * 7 + dip * 5, mix(flach ? 366 : 296, ruhe - (flach ? 0 : 34), hoch), up) - Math.abs(schwung) * 15 * hier, tilt: nx * 0.05 * k + schwung * 0.05 * up };
  male(c, "koerper", [M - 380, 100, M + 380, FT + 34], koerper);
  for (const e of [-1, 1]) male(c, "fuss" + e, [-88, -82, 88, 82], b => fuss(b, e), M + e * 232, FT - 56 - (up > 0 && !calm ? Math.abs(Math.sin(g * 6.5 + (e > 0 ? 1.5 : 0))) * 22 * up : 0));
  // Die Pfoten halten die Bahn an beiden Enden, ruhen sonst auf dem Bauch; die auf der kommenden Seite drückt schon
  const ra = bahn ? kippt(o) * smooth(k) : 0, ry = bahn ? rinneY(o) : 0;
  PFOTE = [-1, 1].map(e => {
    const [x, y] = bahn ? [M + e * GRIFF * Math.cos(ra) - 22 * Math.sin(ra), ry + e * GRIFF * Math.sin(ra) + 28 + (H.next === e ? warn * 9 : 0)] : [M + e * 178, 286], takt = calm ? 0 : Math.max(0, e * Math.sin(g * 9));
    return [mix(x, AUF.hx + e * mix(flach ? 200 : 224, 272, hoch), hier), mix(y, mix(flach ? 440 : 390, 206, hoch) - takt * 34, hier)];
  });
  const sicht = 1 - hier * (1 - hoch); if (sicht > 0.02) { c.globalAlpha = sicht; for (const e of [-1, 1]) arm(c, e, PFOTE[e < 0 ? 0 : 1]); c.globalAlpha = 1; }   // liegt er, verdeckt der Kopf die Arme
  if (!bahn) for (const e of [-1, 1]) pfote(c, e);
}
/** Kopf mit Ohren, Mütze, Gesicht und Rüssel; liefert die Rüsselspitze */
function schlummiKopf(c) {
  const { t, st, goalT: g, goalI: i, calm } = S, { o, H, k, dip, up, hier, hoch, warn, schwung, bahn, hs, hx, hy, tilt } = AUF, bx = st.b.x, by = st.b.y, d = i ? 1 : -1;
  c.save(); c.translate(hx, hy); c.rotate(tilt); c.scale(hs, hs);
  // Ohren hören zum Ball; das Ohr auf der kommenden Seite geht hoch, bei Toren flattern beide
  for (const e of [-1, 1]) {
    const nah = clamp(1 - Math.hypot(bx - (M + e * 280), by - 90) / 420, 0, 1) * k, hebt = H.next === e ? warn : 0, fl = calm ? 0 : up * Math.sin(g * 13);
    c.save(); c.translate(e * 128, -4); c.rotate(e * (0.05 * (1 - k) + Math.sin(t * 1.1 + e) * 0.025 - nah * 0.09 - hebt * 0.26 - up * 0.2 - fl * 0.1)); c.scale(0.9 + nah * 0.07 + hebt * 0.08 + up * 0.1 + fl * 0.08, 1); male(c, "ohr" + e, [e < 0 ? -310 : -40, -200, e < 0 ? 40 : 310, 200], b => ohr(b, e)); c.restore();
  }
  // Mütze schwingt am Bund, der Bommel hängt nach; im flachen Bild liegt sie seitlich
  const sw = Math.sin(t * 1.25) * 0.02 + dip * 0.05 + (calm ? 0 : up * Math.sin(g * 6.5 - 0.8) * 0.12), [zx, zy] = zipfel();
  c.save(); c.translate(0, -104); c.rotate(sw); c.translate(0, 104); male(c, "muetze" + flach, [-140, -270, 370, 20], muetze);
  male(c, "bommel", [-36, -36, 36, 36], b => { shape(b, ell(0, 0, 27), "#f3e4d2", EL, 6); kante(b, ell(0, 0, 27), -30, 27, 0, 1, 14); b.fillStyle = "rgba(170,130,160,.3)"; punkt(b, -3, 7, 13); }, zx + sw * 90, zy + 14 + Math.abs(sw) * 30); c.restore();
  male(c, "kopf", [-180, -170, 180, 146], kopf); male(c, "bund", [-150, -190, 150, -70], bund);
  // Augen: Filz und Knopf; schläft bis zur ersten Ballberührung, danach große runde Augen; ab und zu gähnt er
  const nahe = clamp(1.25 - Math.hypot(bx - M, by - 200) / 330, 0, 1), w = Math.max(nahe, warn, hier), gz = calm || w > 0.35 || k < 1 ? 0 : clamp(Math.sin((t % 11 - 8) / 1.7 * Math.PI) * (t % 11 > 8 && t % 11 < 9.7 ? 1.6 : 0), 0, 1);
  const lacht = up > 0.4, zu = !lacht && ((k < 0.35 && up < 0.2) || gz > 0.5 || (Math.sin(t * 0.83) > 0.992 && w < 0.3)), lx = warn > 0.4 ? H.next : clamp((bx - hx) / 480, -1, 1), ly = warn > 0.4 ? 0.9 : clamp((by - hy) / 360, -1, 1), lid = Math.round((1 - w) * 2);
  for (const e of [-1, 1]) {
    const x = e * 78, y = -8;
    male(c, "braue" + e, [-34, -16, 34, 20], b => { b.strokeStyle = EL; b.lineWidth = 7; b.beginPath(); b.moveTo(-e * 20, -4); b.quadraticCurveTo(e * 6, -8, e * 24, 8); b.stroke(); }, x + e * 2, y - 53 - w * 5 - gz * 8);
    if (lacht || zu) { male(c, lacht ? "lacht" : "zu", [-40, -40, 40, 40], b => { b.strokeStyle = EL; b.lineWidth = lacht ? 11 : 9; b.beginPath(); if (lacht) b.arc(0, 12, 28, Math.PI + 0.2, TAU - 0.2); else b.arc(0, -8, 28, 0.35, Math.PI - 0.35); b.stroke(); }, x, y); continue; }
    male(c, "auge", [-40, -44, 40, 44], b => shape(b, AUGE, "#fffaf0", EL, 6), x, y);
    male(c, "pupille", [-26, -28, 26, 28], b => { shape(b, ell(0, 0, 20, 23), "#1a1846", null); b.fillStyle = "#fff"; punkt(b, -6, -9, 7); b.fillStyle = "rgba(255,255,255,.7)"; punkt(b, 7, 9, 3.4); }, x + lx * 9, y + ly * 10);
    male(c, "lid" + e + lid, [-40, -44, 40, 44], b => { inside(b, AUGE, () => shape(b, ell(-e * 8, -84 + lid * 5, 72, 46, e * 0.2), "#86a8e6", EL, 6)); shape(b, AUGE, null, EL, 6); }, x, y);
  }
  if (up > 0.1) male(c, "mund", [-76, 40, 76, 140], b => { const p = q => { q.moveTo(-66, 50); q.quadraticCurveTo(0, 70, 66, 50); q.quadraticCurveTo(60, 126, 0, 128); q.quadraticCurveTo(-60, 126, -66, 50); q.closePath(); }; shape(b, p, "#7c2a55", EL, 7); inside(b, p, () => { b.fillStyle = "#ff8fa8"; b.beginPath(); b.ellipse(0, 124, 42, 24, 0, 0, TAU); b.fill(); }); shape(b, p, null, EL, 7); }, -d * 34, -2);
  else if (gz > 0) { c.save(); c.translate(-46, 88); c.scale(0.5 + gz * 0.5, 0.2 + gz * 0.8); male(c, "gaehn", [-34, -36, 34, 36], b => { shape(b, ell(0, 0, 24, 28), "#7c2a55", EL, 6); shape(b, ell(0, 14, 13, 8), "#ef8aa2", null); }); c.restore(); }
  else male(c, "laecheln", [-100, 66, 100, 110], b => { b.strokeStyle = EL; b.lineWidth = 6; for (const e of [-1, 1]) { b.beginPath(); b.moveTo(e * 48, 88); b.quadraticCurveTo(e * 76, 100, e * 90, 78); b.stroke(); } });
  c.restore();
  // Rüssel: ruht auf dem Bauch, zeigt zur tiefen Seite der Bahn oder hält den Klotz; beim Tor Trompete seitlich hoch
  const p = bahn ? null : pendel(o), z = mix(H.n < 0 ? -H.next : H.d, H.next, smooth(H.warn)), q = hs / 0.88, ruh = [[hx - 4, hy + 92 * q], [hx + 40, hy + 146 * q], [hx - 58, hy + 128 * q]];
  const halt = p ? [[hx - 14 * p.p, hy + 96 * q], [p.x + 26, p.y - 150], [p.x, p.y - KR - 26]] : [[hx - z * 14, hy + 96 * q], [hx + z * 48, hy + 158 * q], [hx + z * 92, hy + (84 - dip * 22) * q]];
  const oben = [[hx + d * 14 * q, hy + 92 * q], [hx + d * 214 * q, hy + 112 * q], [hx + d * 212 * q, hy + (mix(-22, -112, hoch) + schwung * 9) * q]], v = Math.min(up, 1.08), kk = smooth(k), pt = ruh.map((a, n) => [0, 1].map(e => mix(mix(a[e], halt[n][e], kk), oben[n][e], v)));
  schlauch(c, [[hx, hy + 6 * q], ...pt], 62 * q, (46 + v * 4) * q, hx, hy + 2 * q, d < 0 ? 0.88 : 0.12, hier);
  c.save(); c.translate(hx, hy); c.rotate(tilt); c.scale(q, q); male(c, "falten", [-40, -30, 40, 40], b => { b.strokeStyle = "rgba(27,42,102,.5)"; b.lineWidth = 4; b.beginPath(); for (const [y, r] of [[-12, 13], [3, 19], [19, 24]]) { b.moveTo(-r, y); b.quadraticCurveTo(0, y + 7, r, y); } b.stroke(); }); c.restore();
  if (v > 0.05) { // Trompetenöffnung mit Schallbögen
    const [x, y] = pt[2]; c.save(); c.translate(x, y - 16 * q); c.rotate(d * 0.12); c.scale(v * q, v * q); male(c, "trichter", [-60, -30, 60, 34], b => { shape(b, q2 => { q2.moveTo(-27, 26); q2.quadraticCurveTo(-30, 6, -46, -4); q2.lineTo(46, -4); q2.quadraticCurveTo(30, 6, 27, 26); }, RU, EL, 6); shape(b, ell(0, -4, 46, 17), "#f9b3c0", EL, 6); shape(b, ell(0, -4, 27, 8), "#8c3d68", null); });
    if (!calm) for (let n = 0; n < 2; n++) { const f = (g * 0.9 + n / 2) % 1; c.strokeStyle = `rgba(255,255,255,${(1 - f) * 0.8})`; c.lineWidth = 7; c.beginPath(); c.arc(0, 10, 66 + f * 60, -2.2, -0.94); c.stroke(); } c.restore();
  }
  if (k < 0.35 && up < 0.05) zzz(c, hx + 252 * q, hy - 96 * q);   // schläft, bis der Ball ihn weckt
  return pt[2];
}
/** Alles, was bei Toren vor der abgelegten Bahn liegt; sonst zeichnet mid es hinter ihr */
function szene(c) {
  const spitze = schlummiKopf(c), { goalT: g, st, calm } = S; if (AUF.hier > 0.02) for (const e of [-1, 1]) pfote(c, e);
  wollmaeuse(c, st.b.x, st.b.y, g); if (g < 4.5 && !calm) trompete(c, spitze);
}
const zzz = (c, x, y, gr = 1) => { for (let n = 0; n < 3; n++) { const q = S.calm ? (n + 1) / 4 : (S.t * 0.3 + n / 3) % 1; c.save(); c.translate(x + q * 60 * gr, y + (Math.sin(q * 9) * 8 - q * 110) * gr); c.scale(gr, gr); male(c, "z", [-20, -20, 20, 20], b => { const f = () => { b.beginPath(); b.moveTo(-10, -11); b.lineTo(10, -11); b.lineTo(-10, 11); b.lineTo(10, 11); b.stroke(); }; b.strokeStyle = NA; b.lineWidth = 13; f(); b.strokeStyle = "#dfe8ff"; b.lineWidth = 6; f(); }); c.restore(); } };
// ---------- Hindernisse ----------
/** Rüsselspitze, die vorn herumgreift */
const griff = (c, x, y) => male(c, "griff", [-60, -20, 30, 66], b => { const q = () => { b.beginPath(); b.moveTo(4, 38); b.quadraticCurveTo(-30, 32, -21, 6); b.stroke(); }; b.strokeStyle = EL; b.lineWidth = 42; q(); b.strokeStyle = RU; b.lineWidth = 31; q(); b.strokeStyle = "rgba(200,220,255,.6)"; b.lineWidth = 6; b.beginPath(); b.moveTo(-28, 20); b.lineTo(-27, 6); b.stroke(); }, x, y);
const RR = [-RL - 34, -46, RL + 34, 50], GRIFF = RL - 40;
/** Offene Holzrinne: hinterer Rand und dunkle Innenfläche, davor das Brett mit farbigen, hochgezogenen Enden */
function rinneForm(b) {
  shape(b, box(-RL, -31, RL * 2, 48, 4), lin(b, -31, 12, [[0, "#ffe9bd"], [0.2, "#ffe9bd"], [0.21, "#6b3524"], [0.7, "#9a5630"], [1, "#b8733e"]]), INK, 5);
}
function rinneLippe(b) {
  shape(b, box(-RL, -3, RL * 2, 35, [3, 3, 17, 17]), lin(b, -3, 32, [[0, "#ffe9bd"], [0.22, "#ffe0a8"], [0.24, "#f7cd8c"], [0.7, "#eeb872"], [1, "#d3914c"]]), INK, 5);
  b.strokeStyle = "rgba(150,88,40,.35)"; b.lineWidth = 2.5; b.beginPath(); for (const [x, y, l] of [[-112, 26, 70], [40, 26, 76]]) { b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 4, x + l, y); } b.stroke();
  for (const d of [-1, 1]) { const col = d < 0 ? "#3f9cff" : "#ff6a52"; shape(b, box(d * RL - 14, -39, 28, 77, [9, 9, 14, 14]), linX(b, d * RL - 14, d * RL + 14, [[0, shade(col, 0.25)], [0.4, col], [1, shade(col, -0.2)]]), INK, 5); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.roundRect(d * RL - 8, -32, 6, 34, 3); b.fill(); }
}
const winkel = (b, xs, d) => { b.beginPath(); for (const x of xs) { b.moveTo(x - d * 7, 8); b.lineTo(x + d * 6, 16); b.lineTo(x - d * 7, 24); } b.stroke(); };
function malRinne(c, o) {
  const L = lage(o), k = smooth(o.k), y = rinneY(o), stoss = o.hz < 0.5 ? o.hz / 0.5 : 1;
  c.save(); c.translate(M, y); c.rotate(L.p * RK * k + (S.calm ? 0 : L.warn * Math.sin(S.t * 21) * 0.008));
  weckt(c, "rinne", k, RR, b => { rinneForm(b); rinneLippe(b); });
  // Drei Murmeln rollen zur tiefen Seite
  for (let i = 0; i < 3; i++) { const e = RL - 46 - i * 36, mitte = (i - 1) * 36, x = L.n < 0 ? mitte : mix(L.n ? -L.d * (RL - 46 - (2 - i) * 36) : mitte, L.d * e, smooth((L.seit - 0.12 * i) / 0.9)); murmel(c, x, -13, i, 18); }
  male(c, "lippe", RR, rinneLippe); if (k < 1) { c.globalAlpha = 1 - k; matt(c, "lippe", RR, rinneLippe); c.globalAlpha = 1; }
  // Eingebrannte Kerben: blass nach beiden Seiten, vor dem Kippen und danach kräftig zur tiefen Seite
  const zeig = Math.max(L.warn * (S.calm ? 1 : 0.7 + 0.3 * Math.sin(S.t * 9)), 1 - L.warn < 1 ? 0 : Math.abs(L.p)) * k, ri = L.warn ? L.next : Math.sign(L.p);
  if (zeig < 0.95) { c.globalAlpha = (1 - zeig) * 0.55; male(c, "kerben0", [-120, 0, 120, 30], b => { b.strokeStyle = "#a8501e"; b.lineWidth = 5; winkel(b, [-92, -62, -32], -1); winkel(b, [32, 62, 92], 1); }); }
  if (zeig > 0.05) { c.globalAlpha = zeig; c.scale(ri, 1); male(c, "kerben", [-120, 0, 120, 30], b => { b.strokeStyle = "#c93a1e"; b.lineWidth = 7; winkel(b, [-84, -42, 0, 42, 84], 1); }); } c.globalAlpha = 1;
  c.restore();
  if (stoss < 1 && !S.calm) for (const e of [-1, 0, 1]) wolke(c, M + (o.hx || 0) + e * (26 + stoss * 38), y + (o.hx || 0) * Math.sin(kippt(o)) - 22 - stoss * (e ? 14 : 34), 12 + stoss * 8, 1 - stoss);
  if (AUF.hier <= 0.02) for (const e of [-1, 1]) pfote(c, e);
  const a = L.next * RK; pfeil(c, M + L.next * (RL + 62), RY + Math.sin(a) * L.next * 60 - 12, Math.PI / 2 - L.next * 0.35, L.warn, 1.45);
}
const PR = [-64, -92, 64, 64];
function pendelForm(b) { // Bauklotz mit Henkel für den Rüssel
  b.strokeStyle = INK; b.lineWidth = 20; b.beginPath(); b.arc(0, -46, 24, Math.PI, TAU); b.stroke(); b.strokeStyle = "#ff5a4a"; b.lineWidth = 10; b.stroke();
  shape(b, box(-KR, -KR, KR * 2, KR * 2, 14), linX(b, -KR, KR, [[0, "#2379e0"], [0.45, "#3f9cff"], [1, "#64b4ff"]]), INK, 5); b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(-KR + 12, -KR + 7, KR * 2 - 24, 7);
  shape(b, ell(0, 4, 30), "#fff4d8", null); b.fillStyle = "#1f66c4"; stern(b, 24, 0, 5);
}
function malPendel(c, o) {
  const L = lage(o), P = pendel(o), k = smooth(o.k), v = L.n >= 0 && L.seit < 0.6 ? Math.sin(L.seit / 0.6 * Math.PI) : 0;
  if (v > 0.2) { c.strokeStyle = `rgba(255,255,255,${v * 0.7})`; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); for (const q of [-28, 0, 28]) { c.moveTo(P.x - L.d * (KR + 22), P.y + q); c.lineTo(P.x - L.d * (KR + 66 - Math.abs(q)), P.y + q - 4); } c.stroke(); }
  c.save(); c.translate(P.x, mix(290, P.y, k)); c.rotate(-L.d * v * 0.16 + nachwippen(o.hz) * 0.18 + (S.calm ? 0 : L.warn * Math.sin(S.t * 21) * 0.02)); weckt(c, "pendel", k, PR, pendelForm); c.restore();
  if (k > 0.9) griff(c, P.x + 8, P.y - KR - 46);
  pfeil(c, P.x + L.next * (KR + 58), P.y, L.next > 0 ? 0 : Math.PI, L.warn, 1.35);
}
const DR = [-KW - 16, -KH - 16, KW + 16, 16], DACH = c => { c.moveTo(-KW + 4, 0); c.quadraticCurveTo(-KW - 6, -4, -KW + 6, -16); c.lineTo(-13, -KH + 5); c.quadraticCurveTo(0, -KH - 6, 13, -KH + 5); c.lineTo(KW - 6, -16); c.quadraticCurveTo(KW + 6, -4, KW - 4, 0); c.closePath(); };
/** Dachklotz mit Gesicht: lenkt den Ball zur Seite, duckt sich und hüpft */
function malKlotz(c, o) {
  const T = takt(o), h = sprung(o), duck = T.warn * 0.2 + (o.hz < 0.5 ? Math.sin(o.hz / 0.5 * Math.PI) * 0.16 : 0) - (h ? 0.1 : 0), zit = S.calm ? 0 : T.warn * Math.sin(S.t * 21) * 1.6, lx = clamp((S.st.b.x - o.x) / 300, -1, 1) * 3, ly = clamp((S.st.b.y - G + 40) / 300, -1, 1) * 3;
  c.fillStyle = "rgba(50,10,50,.35)"; c.beginPath(); c.ellipse(o.x, G + 3, KW * (1 - h / 220), 9, 0, 0, TAU); c.fill();
  c.save(); c.translate(o.x + zit, G - h); c.scale(1 + duck * 0.7, 1 - duck);
  fest(c, "dach", DR, b => { shape(b, DACH, lin(b, -KH, 0, [[0, "#ff7a5e"], [1, "#e83a4c"]]), INK, 5); b.strokeStyle = "rgba(255,255,255,.6)"; b.lineWidth = 6; b.beginPath(); b.moveTo(-46, -28); b.lineTo(-10, -73); b.stroke(); for (const d of [-1, 1]) { shape(b, ell(d * 15, -38, 10, 12), "#fffaf0", INK, 3.5); b.fillStyle = "rgba(255,210,160,.75)"; punkt(b, d * 34, -22, 7); } });
  c.fillStyle = INK; c.beginPath(); for (const d of [-15, 15]) { c.moveTo(d + lx + 5, -38 + ly); c.arc(d + lx, -38 + ly, 5, 0, TAU); } c.fill();
  c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); if (h || o.hz < 0.5) c.arc(0, -17, 6, 0, TAU); else if (T.warn) { c.moveTo(-7, -17); c.lineTo(7, -17); } else c.arc(0, -23, 9, 0.4, Math.PI - 0.4); c.stroke(); c.restore();
  pfeil(c, o.x, G - KH - 54, -Math.PI / 2, T.warn, 1);
}

// Eisenbahn: Teile von der Seite, Fahrt nach rechts; c wird für die Gegenrichtung gespiegelt
const ZR = [-88, -126, 102, 18], RAD = (b, x, r) => { shape(b, ell(x, -r, r), "#ffd02e", INK, 4.5); shape(b, ell(x, -r, r * 0.36), "#fff1cf", INK, 3); };
const LADUNG = [null,
  b => { klotz(b, -34, -104, 68, 68, "#2f8cf0", null, INK); shape(b, box(-21, -89, 42, 42, 6), "#fff6e0", null); b.fillStyle = "#1f66c4"; stern(b, 18, 0, -67); },
  b => { shape(b, poly([[-56, -38], [0, -108], [56, -38]]), "#ff5a4a", INK, 5); b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); poly([[-38, -46], [-2, -91], [-2, -79], [-28, -46]])(b); b.fill(); },
  b => { shape(b, bogen(-50, -38, 100, 50, 24), "#26b978", INK, 5); b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(-42, -82, 84, 6); }];
/** Lok mit Gesicht vorn: die Pupillen kommen je Bild dazu, wach = false schläft */
function lok(b, wach = true) {
  shape(b, poly([[50, -26], [86, -1], [50, -1]]), "#ffd02e", INK, 5); shape(b, box(-60, -36, 114, 20, 6), "#2456c8", INK, 5); shape(b, box(-54, -88, 46, 54, 6), "#ff4d43", INK, 5); shape(b, box(-62, -102, 62, 17, 7), "#ffd02e", INK, 5); shape(b, box(-44, -78, 25, 24, 5), "#ffeeb0", INK, 4);
  shape(b, poly([[2, -70], [-3, -106], [27, -106], [22, -70]]), "#2456c8", INK, 5); shape(b, box(-10, -78, 74, 46, 22), "#ff4d43", INK, 5); b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(4, -73, 38, 5);
  for (const x of AUGL) if (wach) shape(b, ell(x, -58, 10.5, 12), "#fff", INK, 3.5); else { shape(b, ell(x, -58, 10.5, 12), "#ff8a78", INK, 3.5); b.beginPath(); b.arc(x, -59, 7, 0.2, Math.PI - 0.2); b.lineWidth = 4; b.stroke(); }
  b.strokeStyle = INK; b.lineWidth = 4; b.beginPath(); b.arc(39, -44, 7, 0.2, Math.PI - 0.2); b.stroke(); RAD(b, -36, 17); RAD(b, 6, 13); RAD(b, 38, 13);
}
const AUGL = [27, 50], pupillen = (c, dx, dy) => { c.fillStyle = INK; c.beginPath(); for (const x of AUGL) { c.moveTo(x + dx + 5, -58 + dy); c.arc(x + dx, -58 + dy, 5, 0, TAU); } c.fill(); };
function wagen(b, art) { shape(b, box(-70, -30, 20, 8, 3), "#5b3a2a", INK, 3.5); LADUNG[art](b); shape(b, box(-56, -40, 112, 24, 6), "#f2b46a", INK, 5); b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(-49, -36, 98, 5); RAD(b, -32, 14); RAD(b, 32, 14); }
/** Holzgleis: dunkle Schwellen, zwei kühle Schienen (Schuhe und Laufringe heben sich ab) */
const gleis = b => { for (let x = X0 - 60; x < X1 + 40; x += 50) shape(b, poly([[x, G - 7], [x + 27, G - 7], [x + 30, G + 31], [x - 3, G + 31]]), "#a8748c", "#3a1c4e", 3); for (const [y, h] of [[G - 2, 7], [G + 17, 8]]) { shape(b, box(X0 - 60, y, X1 - X0 + 120, h, 3), "#b796c6", "#3a1c4e", 3); b.fillStyle = "#e6d0ec"; b.fillRect(X0 - 60, y + 1.5, X1 - X0 + 120, 2.5); } };
// Tunnel aus drei Bauklotz-Ringen, von schräg vorn gesehen (Ursprung X0 oder X1 auf Höhe TB, zeigt nach rechts)
const TB = G + 20, TX = -6, TY = -60, MUND = ell(TX, TY, 35, 64), TR = [-190, -190, 66, 14];
function tunnelForm(b) {
  b.fillStyle = "rgba(30,8,50,.4)"; b.beginPath(); b.ellipse(-72, 2, 108, 10, 0, 0, TAU); b.fill();
  inside(b, box(-300, -300, 500, 304, 0), () => {
    for (const [x, col] of [[-122, "#3f9c88"], [-82, "#4a7cc8"], [-42, "#cf6560"]]) { const p = c => { c.ellipse(x, TY, 48, 78, 0, Math.PI / 2, Math.PI * 1.5); c.ellipse(x + 40, TY, 48, 78, 0, -Math.PI / 2, Math.PI / 2); c.closePath(); }; shape(b, p, lin(b, -138, 0, [[0, shade(col, 0.14)], [0.4, col], [1, shade(col, -0.3)]]), NA, 5); inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.22)"; b.fillRect(x - 20, -126, 60, 6); }); }
    b.fillStyle = "rgba(255,236,206,.8)"; for (const [x, f] of [[-148, stern], [-108, kreis], [-68, herz]]) { b.save(); b.translate(x, -62); f(b, 11); b.restore(); }
    shape(b, ell(TX, TY, 48, 78), "#e9cfae", NA, 5); shape(b, MUND, lin(b, -124, 0, [[0, "#3a1c52"], [1, "#4a2a66"]]), NA, 4.5);
    inside(b, MUND, () => { glow(b, TX - 4, -88, 78, "255,176,80", 0.8); b.strokeStyle = NA; b.lineWidth = 4; b.beginPath(); b.moveTo(TX - 6, -126); b.lineTo(TX - 6, -104); b.stroke(); shape(b, box(TX - 14, -106, 16, 20, 5), "#ffe27a", NA, 3.5); });   // Nachtlicht
  });
  b.strokeStyle = NA; b.lineWidth = 5; b.beginPath(); b.moveTo(-122, 4); b.lineTo(26, 4); b.stroke(); shape(b, box(-67, -156, 10, 24, 2), "#e9cfae", NA, 4); // Lampenmast
}
/** Sichtbarer Bereich der Strecke: zwischen den Tunneln und in den Tunnelmündern */
const strecke = c => { c.rect(X0 + TX, G - 260, X1 - X0 - TX * 2, 310); for (const x of [X0 + TX, X1 - TX]) { c.moveTo(x + 35, TB + TY); c.ellipse(x, TB + TY, 35, 64, 0, 0, TAU); } };
const schatten = c => { for (const [x, d] of [[X0, 1], [X1, -1]]) { c.save(); c.translate(x, TB); c.scale(d, 1); male(c, "tunnelschatten", TR, b => inside(b, box(-60, -200, 160, 204, 0), () => { b.fillStyle = linX(b, TX - 35, TX + 14, [[0, "rgba(22,10,48,.8)"], [1, "rgba(22,10,48,0)"]]); b.beginPath(); MUND(b); b.fill(); })); c.restore(); } };
const kegel = (c, x, d, a) => { c.save(); c.globalAlpha = a; c.translate(x, G - 46); c.scale(d, 1); male(c, "kegel", [0, -110, 360, 74], b => { b.fillStyle = linX(b, 0, 350, [[0, "rgba(255,222,84,.95)"], [0.4, "rgba(255,222,96,.45)"], [1, "rgba(255,226,120,0)"]]); b.beginPath(); poly([[0, -8], [350, -92], [350, 66], [0, 10]])(b); b.fill(); b.fillStyle = linX(b, 30, 330, [[0, "rgba(255,246,190,1)"], [1, "rgba(255,246,190,0)"]]); b.fillRect(20, 45.5, 310, 4); b.fillRect(20, 65, 310, 4); }); c.restore(); };
/** Wartende Lok und Vorwarnung: Knopflampe geht an, Rauch quillt, die Lok öffnet die Augen */
function abfahrt(c, Z) {
  const d = Z.next, an = Z.warn, t = S.t, zit = an && !S.calm ? Math.sin(t * 21) * 1.6 : 0, x = d > 0 ? X0 : X1;
  c.save(); c.beginPath(); strecke(c); c.clip(); if (an) kegel(c, x + d * 40, d, an * 0.75);
  c.save(); c.translate(x - d * (28 - zit), G + 2); c.scale(d, 1); if (an) { fest(c, "wagen0", ZR, b => lok(b)); pupillen(c, 4, 0); } else male(c, "lokzu", ZR, b => lok(b, false)); c.restore(); c.restore(); schatten(c);
  if (!an) zzz(c, x + d * 22, G - 122, 0.62);
  else if (!S.calm) for (let k = 0; k < 6; k++) { const q = (t * 1.1 + k / 6) % 1; wolke(c, x + d * (26 + q * 70), G - 112 - q * 52 + (k % 3) * 12, 10 + q * 16, 1 - q); }
}
function malZug(c, o) {
  const Z = zug(o), t = S.t;
  male(c, "strecke", [X0 - 190, G - 172, X1 + 190, G + 36], b => { for (const [x, d] of [[X0, 1], [X1, -1]]) { b.save(); b.translate(x, TB); b.scale(d, 1); tunnelForm(b); b.restore(); } inside(b, strecke, () => gleis(b)); schatten(b); });
  for (const d of [-1, 1]) { const an = Z.next === d && Z.warn > 0.5, x = (d > 0 ? X0 : X1) - d * 62; if (an) glow(c, x, TB - 166, 84, "255,214,90", S.calm ? 0.9 : 0.75 + 0.2 * Math.sin(t * 9)); male(c, "signal" + an, [-24, -24, 24, 24], b => { shape(b, ell(0, 0, 15), an ? "#ffe04a" : "#8a6a4c", NA, 4.5); b.fillStyle = "rgba(255,255,255,.6)"; punkt(b, -5, -6, 3.5); }, x, TB - 166); }
  if (!Z.da) abfahrt(c, Z);
  if (Z.warn) { // rote Pfeile laufen das Gleis entlang
    const f = clamp((WARN - Z.rest) / 1.1, 0, 1); c.lineCap = c.lineJoin = "round"; c.beginPath(); for (let k = 0; k < 10; k++) { if (k / 10 > f) break; const x = M + Z.next * (k * 94 - 420); c.moveTo(x - Z.next * 9, G + 2); c.lineTo(x + Z.next * 8, G + 12); c.lineTo(x - Z.next * 9, G + 22); } c.strokeStyle = INK; c.lineWidth = 15; c.stroke(); c.strokeStyle = "#ff3b4e"; c.lineWidth = 8; c.stroke();
  }
  if (Z.da) {
    c.save(); c.beginPath(); strecke(c); c.clip(); const n = wagenX(Z, 0); kegel(c, n + Z.d * 58, Z.d, 1);
    for (let i = o.last.length; i >= 0; i--) {
      const x = wagenX(Z, i), hw = o.hw[i], art = i ? o.last[i - 1] : 0, feder = hw < 0.7 ? Math.sin(hw * 22) * Math.exp(-hw * 6) : 0; if (x < X0 - 120 || x > X1 + 120) continue;
      c.fillStyle = "rgba(30,8,50,.4)"; c.beginPath(); c.ellipse(x, G + 3, 66, 8, 0, 0, TAU); c.fill();
      c.save(); c.translate(x, G + 2 - (S.calm ? 0 : Math.abs(Math.sin(t * 9 + i)) * 1.8)); c.scale(Z.d * (1 + feder * 0.1), 1 - feder * 0.22); c.rotate(feder * 0.06 + (S.calm ? 0 : Math.sin(t * 9 + i * 1.8) * 0.008));
      fest(c, "wagen" + art, ZR, b => (art ? wagen(b, art) : lok(b))); if (!i) pupillen(c, o.gast > 0 ? -2 : 4, o.gast > 0 ? -6 : 1); c.restore();
      c.fillStyle = "#b5491c"; c.beginPath(); for (const [rx, q] of i ? [[-32, 14], [32, 14]] : [[-36, 17], [6, 13], [38, 13]]) { const a = Z.s / q, px = x + Z.d * (rx + Math.cos(a) * q * 0.62), py = G + 1 - q + Math.sin(a) * q * 0.62; c.moveTo(px + 3, py); c.arc(px, py, 3, 0, TAU); } c.fill();
    }
    if (!S.calm) for (let k = 0; k < 5; k++) { const q = (t * 1.1 + k / 5) % 1; wolke(c, n + Z.d * (12 - q * 150), G - 118 - q * 46, 9 + q * 15, 1 - q * q); }
    c.restore(); schatten(c);
  }
  pfeil(c, (Z.next > 0 ? X0 : X1) + Z.next * 92, G - 156, Z.next > 0 ? 0 : Math.PI, Z.warn, 1.15);
}
const MALE = { "kz-rinne": malRinne, "kz-pendel": malPendel, "kz-klotz": malKlotz, "kz-zug": malZug };

// ---------- Torjubel: der Rüssel trompetet Knöpfe, Stifte, Söckchen, Klötzchen und Sterne ----------
const FLUG = (() => { const r = rng(91); return Array.from({ length: 22 }, (_, k) => [r(-1, 1), r(0.5, 1), r(0, TAU), 0.35 + k * 0.095, k % 5, r(1.3, 2)]); })();
const DING = [
  (b, col) => { shape(b, ell(0, 0, 19), col, INK, 4); shape(b, ell(0, 0, 12), null, "rgba(10,18,48,.35)", 3); b.fillStyle = INK; for (const x of [-4.5, 4.5]) for (const y of [-4.5, 4.5]) punkt(b, x, y, 2.6); },
  b => { shape(b, box(-26, -7, 38, 14, 2), "#5fd08a", INK, 4); shape(b, poly([[12, -7], [28, 0], [12, 7]]), "#f0cfa0", INK, 4); shape(b, box(-32, -7, 9, 14, 3), "#ff9fb4", INK, 4); },
  (b, col) => { shape(b, c => { c.moveTo(-10, -26); c.lineTo(10, -26); c.lineTo(10, 2); c.quadraticCurveTo(28, 4, 26, 16); c.quadraticCurveTo(24, 24, 8, 23); c.quadraticCurveTo(-12, 22, -10, 4); c.closePath(); }, "#fff4e0", INK, 4); b.fillStyle = col; b.fillRect(-8, -18, 16, 6); b.fillRect(-8, -7, 16, 6); punkt(b, 18, 15, 5); },
  b => { klotz(b, -16, -16, 32, 32, "#3f9cff", null, INK); b.fillStyle = "#fff4d8"; stern(b, 9, 0, 2); },
  b => { b.fillStyle = b.strokeStyle = INK; b.lineWidth = 9; stern(b, 20); b.stroke(); b.fillStyle = "#ffd95e"; stern(b, 20); },
];
function trompete(c, [x0, y0]) {
  const { goalT: g, goalI: i } = S, d = i ? 1 : -1;
  for (const [a, v, r, del, art, q] of FLUG) {
    const u = g - del; if (u < 0 || u > 2.4) continue; const x = x0 + (a * 310 + d * 40) * v * u, y = y0 - 26 - 640 * v * u + 460 * u * u; if (y > G) continue;
    c.save(); c.translate(x, y); c.rotate(r + u * 3 * a); const w = q * clamp(u * 5, 0.3, 1); c.scale(w, w); c.globalAlpha = clamp((2.4 - u) * 3, 0, 1); male(c, "ding" + art + i, [-38, -34, 34, 34], b => DING[art](b, TCOL[i])); c.restore();
  }
}
// ---------- Physik, grob: nur für den Eindruck im Labor ----------
const FUSS = 54;
function physRinne(o, b, r, dt) { // nur von oben fest
  const L = lage(o), a = kippt(o), co = Math.cos(a), si = Math.sin(a), dx = b.x - M, dy = b.y - RY, lx = dx * co + dy * si, ly = -dx * si + dy * co, vn = -b.vx * si + b.vy * co;
  if (o.k < 1 || Math.abs(lx) > RL || ly < -r - 2 || ly > 14 || vn <= 0) return; if (vn > 160) { o.hz = 0; o.hx = lx; }
  const vt = b.vx * co + b.vy * si + L.p * 620 * dt, n = vn > 160 ? -vn * 0.4 : 0, l2 = -r - ly - 2; b.vx = vt * co - n * si; b.vy = vt * si + n * co; b.x -= si * l2; b.y += co * l2;
}
function physPendel(o, b, r, dt) {
  if (o.k < 1) return; const P = pendel(o), P0 = pendel({ ...o, u: o.u - dt }), dx = b.x - P.x, dy = b.y - P.y, q = Math.hypot(dx, dy) || 1, R = KR + 5 + r; if (q > R) return;
  const nx = dx / q, ny = dy / q, wx = (P.x - P0.x) / dt, wy = (P.y - P0.y) / dt, vn = (b.vx - wx) * nx + (b.vy - wy) * ny; b.x = P.x + nx * R; b.y = P.y + ny * R; if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; o.hz = 0; }
}
function physKlotz(o, st, b, r, dt) {
  const h = sprung(o), auf = h > sprung({ ...o, u: o.u - dt }), dx = b.x - o.x, top = G - h - KH * (1 - Math.abs(dx) / KW);
  if (Math.abs(dx) < KW && b.y + r * 1.25 > top && b.y < G - h) { const s = Math.sign(dx) || 1, nx = s * 0.77, ny = -0.64, vn = b.vx * nx + b.vy * ny; b.y = top - r * 1.25; if (vn < 60) { const p = Math.max(240, -vn * 0.8) + (auf ? 420 : 0); b.vx += (p - vn) * nx; b.vy += (p - vn) * ny; o.hz = 0; } }
  for (const p of st.p) { const e = Math.abs(p.x - o.x), y = G - h - KH * (1 - e / KW) - FUSS; if (e < KW && p.y > y) { p.y = y; p.vy = auf ? -620 : 0; } }
}
function physZug(o, st, b, r, dt) {
  const Z = zug(o); if (!Z.da) return;
  for (let i = 0; i <= o.last.length; i++) {
    const x = wagenX(Z, i), art = i ? o.last[i - 1] : 0; if (x < X0 + 20 || x > X1 - 20) continue; const dx = b.x - x, h = hoch(art, dx * Z.d);
    if (Math.abs(dx) < 60 + r && b.y + r > G - h) {
      if (Math.abs(dx) < 58 && b.y < G - h + 26) { b.y = G - h - r; const v = Math.max(260, Math.abs(b.vy) * (art === 1 ? 0.95 : 0.7)); b.vy = -v; b.vx += Z.d * V * 0.3 + (art === 2 ? Math.sign(dx) * v * 0.8 : 0); }
      else { const s = Math.sign(dx) || 1; b.x = x + s * (60 + r); b.vx = s * Math.max(s * b.vx, s === Z.d ? V + 160 : 120); }
      if (o.hw[i] > 0.3) o.hw[i] = 0;
    }
    // Wer nicht springt, wird aufgeladen und fährt obendrauf mit
    for (const p of st.p) { const e = p.x - x, y = G - hoch(art, e * Z.d) - FUSS; if (Math.abs(e) < 62 && p.y > y - 3 && p.vy >= -60) { if (p.vy > 200) o.hw[i] = 0; o.gast = 0.2; p.y = Math.max(y, p.y - 900 * dt); p.vy = 0; p.x += Z.d * V * dt; } }
  }
}

export default {
  bg(b, R, L) {
    flach = R.y0 > -300; wand(b, R); boden(b, R, L);
    b.fillStyle = "rgba(20,14,60,.4)"; b.beginPath(); b.ellipse(BX + 246, FT + 6, 220, 13, 0, 0, TAU); b.fill();
    male(b, "burg" + flach, [90, 40, 530, 340], burg);
    lampe(b); vorn(b);
  },
  make: (i = 0) => LAYOUTS[i](),
  mid(c, s) {
    S = s; const g = s.goalT, a = g < JUB ? smooth(g / 0.5) * (1 - smooth((g - JUB + 0.8) / 0.8)) : 0;
    if (a > 0) { c.fillStyle = "#d9ffb8"; c.globalAlpha = a; for (const [x, y, r] of LEUCHT) stern(c, r * (1.1 + 0.2 * Math.sin(g * 5 + x)), x, y, x); c.globalAlpha = 1; }
    lichter(c, a, s.goalI); lampenfarbe(c, a, s.goalI); rakete(c, g); kette(c);
    schlummi(c); if (AUF.hier <= 0.02) szene(c);
  },
  /** Niedrige Grafik: dasselbe Bild ohne Zittern, Hüpfen und fliegende Teile */
  lite(c, s) { this.mid(c, { ...s, calm: true }); },
  obs(c, o) { const f = MALE[o.t]; if (f) f(c, o); if (o === S.st.obs[0] && AUF.hier > 0.02) szene(c); return !!f; },
  /** Kleine Zutaten an den Standardtoren: Sternanhänger links, Wäscheklammer und Lampenlicht rechts */
  near(c, { t }) {
    const y = G - GOAL_H; c.save(); c.translate(GOAL_W + 2, y + 4); c.rotate(Math.sin(t * 1.6) * 0.1); male(c, "anhaenger", [-34, -4, 34, 86], b => { b.strokeStyle = INK; b.lineWidth = 4; b.beginPath(); b.moveTo(0, 0); b.lineTo(0, 28); b.stroke(); b.translate(0, 50); b.fillStyle = b.strokeStyle = INK; b.lineWidth = 9; stern(b, 25); b.stroke(); b.fillStyle = "#ffd95e"; stern(b, 25); b.fillStyle = "rgba(255,255,255,.6)"; punkt(b, -6, -5, 3.5); }); c.restore();
    male(c, "klammer", [W - GOAL_W - 16, y - 36, W - GOAL_W + 60, G], b => { b.fillStyle = "rgba(255,206,130,.95)"; b.fillRect(W - GOAL_W - 5, y + 8, 4, GOAL_H - 12); b.translate(W - GOAL_W + 28, y + 4); b.rotate(0.12); b.scale(1.45, 1.45); shape(b, box(-8, -22, 8, 44, 3), "#ffb84a", INK, 3.5); shape(b, box(0, -22, 8, 44, 3), "#ffd98a", INK, 3.5); shape(b, box(-10, -4, 20, 6, 2), "#8fa0c8", INK, 2.5); });
  },
  air(c, { t }) { // Staub im Lampenlicht
    c.fillStyle = "rgba(255,226,160,.6)"; c.beginPath(); for (let i = 0; i < 12; i++) { const y = 60 + ((i * 0.377 + t * 0.016) % 1) * 300, x = LX + Math.sin(i * 2.4) * (60 + (y - 20) * 0.6) + Math.sin(t * 0.6 + i) * 14, r = 1.6 + (i % 3) * 0.7; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill();
  },
  physik({ st, dt, obs }) {
    const b = st.b, r = b.r || 24, spielt = st.ph === "play", wach = spielt && b.lt >= 0;
    for (const o of obs) {
      o.hz += dt; o.gast -= dt; o.k = clamp(o.k + (wach ? dt / 0.7 : -dt / 0.4), 0, 1); if (o.hw) o.hw = o.hw.map(h => h + dt);
      // Uhr läuft ab der ersten Ballberührung; ein fahrender Zug eilt nach einem Tor noch nach Hause
      if (wach) o.u += dt; else if (o.t === "kz-zug" && zug(o).da) o.u += dt * 2.2; else if (o.u) { o.u = 0; o.sg = -o.sg; }
      if (!spielt) continue;
      if (o.t === "kz-rinne") physRinne(o, b, r, dt); else if (o.t === "kz-pendel") physPendel(o, b, r, dt); else if (o.t === "kz-klotz") physKlotz(o, st, b, r, dt); else physZug(o, st, b, r, dt);
    }
  },
};
