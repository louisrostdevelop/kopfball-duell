// Kinderzimmer bei Nacht: Wenn das Licht ausgeht, spielt das Spielzeug Fußball. Der Plüschelefant Schlummi schläft bis zum
// Anpfiff, dann hält er die Murmelbahn ins Spiel und kippt sie. Die Holzeisenbahn kommt hinter seinem Rücken hervor, fährt nach
// vorn aufs Feld und wieder hinter ihn zurück. Vor jeder Ansage läuft links eine Murmel durch die Klötzchenburg und läutet die Glocke.
// Fürs Auge gilt: weißer Rand = fest, roter Pfeil = gleich bewegt sich etwas dorthin. Alles, was mitspielt, folgt aus o.z in
// mechanik.js (Rinne a, dir, warn; Zug s, dir, warn; beide hold, tk, t0, sg), der Rest aus der Zeit.
// Orte gelten für die normale Feldbreite; mittig() rückt die Kulisse in die Mitte des Felds im laufenden Spiel.
import { FT, G, GOAL_W, INK, JUBEL, TAU, TEAM_RGB, W, W0, back, blit, box, clamp, ell, glow, inside, layer, lin, linX, mix, poly, rng, shade, shape, smooth } from "../../zeichnen.js";

const M = W0 / 2, NA = "#17204f";                     // NA: Kontur der Kulisse (weicher als INK)
const kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const mittig = c => { const dx = W / 2 - M; c.translate(dx, 0); return dx; };
const TCOL = ["#ff7a28", "#28d6f0"];
let flach = false;                                    // flaches Bild (Handy quer): Elefant tiefer und kleiner, Mütze zur Seite
const male = (c, key, r, draw, x = 0, y = 0) => blit(c, layer("kinderzimmer-" + key, ...r, draw), x, y);

// ---------- Lage des laufenden Bilds ----------
const WARN = 1.4, KETTE = 2.4;                        // Ankündigung wie in mechanik.js; so lange läuft vorher die Murmel
const FREI = 1.6, KURVE = 132, ABSTAND = 118, KL = Math.PI * KURVE, FRUEH = 0.7075;   // Maße aus mechanik.js
const mass = () => (W - 2 * GOAL_W - 240) / (1520 - 2 * GOAL_W - 240);
let S = { t: 0, el: 0, goalT: 9, goalI: 0, calm: true, fein: false, wach: 0, kopfK: 0.88, kopfY: 98, ball: { x: M, y: 100 }, rinne: null, zug: null };
/** fein: hohe Grafik, dann auch Rauch, Spielzeugregen und Lichtkegel */
function neueLage(s, dx, fein) {
  const obs = (s.st?.obs || []).map((o, i) => { const q = s.view?.obsP?.[i]; return q?.z ? { ...o, z: q.z } : o; });
  const rinne = obs.find(o => o.t === "kinderzimmer-rinne"), zug = obs.find(o => o.t === "kinderzimmer-zug"), z = (rinne || zug)?.z, b = s.view?.b;
  const wach = z ? (z.hold ? (z.tk < 0 ? 0 : 1 - smooth((s.el - z.tk) / 0.4)) : smooth((s.el - z.t0) / 0.5)) : s.st?.ph === "play" ? 1 : 0;
  flach = s.y0 > -230;
  // Je weniger Platz über dem Feld ist, desto kleiner und tiefer sitzt der Kopf: Die Anzeige verdeckt höchstens die Mütze
  const e = clamp((s.y0 + 230) / 76, 0, 1), f = clamp((s.y0 + 154) / 137, 0, 1);
  S = { ...s, goalT: s.wdh ? 9 : s.goalT, fein, wach, kopfK: mix(mix(0.88, 0.66, e), 0.52, f), kopfY: mix(mix(98, 154, e), 212, f), ball: b ? { x: b.x - dx, y: b.y } : { x: M, y: 100 }, rinne, zug };
}
/** Sekunden bis zur nächsten Wirkung (Rinne kippt, Lok wird fest); null: es läuft kein Spiel */
function rest(o) {
  if (o.z.hold) return null;
  const u = S.el - o.z.t0, m = mass(), erst = o === S.zug ? o.erst + (o.lauf * m + KL - KURVE * FRUEH) / (o.v * m) : FREI;
  return u < erst ? erst - u : o.per - (u - erst) % o.per;
}
/** Jubel 0 bis 1 (mit Überschwingen), endet spätestens mit dem Anpfiff; bei „Weniger Bewegung“ ein Standbild */
const jubel = () => { const g = S.goalT; return g >= JUBEL ? 0 : S.calm ? +(g < JUBEL - 0.4) : (g < 0.45 ? back(g / 0.45) : 1 - smooth((g - JUBEL + 0.6) / 0.6)) * ((S.rinne || S.zug)?.z.hold === 0 ? 1 - S.wach : 1); };
/** Sekunden seit dem letzten Treffer */
const seit = o => { const h = S.t - (o.hitT ?? -9); return h < 0 ? 9 : h; };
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
  const FX = flach ? 176 : 262, FY = flach ? -8 : -78, fk = flach ? 0.52 : 0.88;   // Mondfenster
  glow(b, LX, 70, 720, "255,146,84", 0.5); glow(b, FX, FY, 520, "150,205,255", 0.42);
  // Lampenschein: nach unten klar, nach oben weich auslaufend
  const kegel = (y0, y1, w0, w1, a) => { b.fillStyle = lin(b, y0, y1, [[0, `rgba(255,206,116,${a})`], [0.55, `rgba(${LAMPE},${a * 0.4})`], [1, `rgba(${LAMPE},0)`]]); b.beginPath(); poly([[LX - w0, y0], [LX + w0, y0], [LX + w1, y1], [LX - w1, y1]])(b); b.fill(); };
  for (let i = 0; i < 9; i++) { kegel(LY - 314, -190, 10 + i * 5, 40 + i * 24, 0.055); kegel(LY - 192, FT + 60, 60 + i * 5, 190 + i * 24, 0.075); }
  // Mondfenster
  b.save(); b.translate(FX, FY); b.scale(fk, fk); shape(b, ell(0, 0, 148), "#7c62ab", NA, 6); shape(b, ell(0, 0, 122), "#0e1c55", NA, 5);
  inside(b, ell(0, 0, 120), () => {
    b.fillStyle = lin(b, -120, 120, [[0, "#0d1c58"], [0.6, "#2558a4"], [1, "#5fa3d8"]]); b.fillRect(-130, -130, 260, 260);
    glow(b, 34, -20, 120, "250,214,120", 0.6); b.fillStyle = "#efc968"; punkt(b, 34, -20, 44); b.fillStyle = "rgba(196,140,70,.45)"; for (const [dx, dy, r1] of [[20, -32, 9], [48, -6, 12], [26, 0, 5]]) punkt(b, dx, dy, r1);
    b.fillStyle = "#fff"; for (const [dx, dy, r1] of [[-70, -60, 3], [-40, -84, 2], [-86, -10, 2.4], [-52, -22, 2], [90, 34, 2]]) punkt(b, dx, dy, r1);
    b.fillStyle = "#1b3f7c"; for (const [dx, r1] of [[-90, 66], [-20, 84], [70, 70], [130, 60]]) punkt(b, dx, 148, r1);
  });
  b.fillStyle = "#7c62ab"; b.fillRect(-6, -120, 12, 240); b.fillRect(-120, -6, 240, 12);
  b.strokeStyle = "rgba(255,255,255,.3)"; b.lineWidth = 6; b.beginPath(); b.arc(0, 0, 138, 3.5, 5.2); b.stroke(); b.restore();
  // Mondstrahl, ganz schwach
  b.fillStyle = lin(b, FY, FT, [[0, "rgba(160,205,255,.16)"], [1, "rgba(160,205,255,.05)"]]); b.beginPath(); poly([[FX - 96 * fk, FY + 30], [FX + 84 * fk, FY - 70 * fk], [MOND[0] + 150, FT], [MOND[0] - 190, FT]])(b); b.fill();
  // Leuchtsterne und Fußleiste
  b.fillStyle = "rgba(201,247,166,.3)"; for (const [x, y, q] of LEUCHT) stern(b, q, x, y, x);
  b.fillStyle = lin(b, 268, FT, [[0, "#566cb4"], [1, "#354786"]]); b.fillRect(R.x0, 274, w, FT - 274); b.fillStyle = "rgba(255,255,255,.28)"; b.fillRect(R.x0, 274, w, 5); b.fillStyle = "rgba(14,20,70,.4)"; b.fillRect(R.x0, 268, w, 6);
  b.fillStyle = linX(b, 1000, 1800, [[0, "rgba(255,190,110,0)"], [0.5, "rgba(255,190,110,.34)"], [1, "rgba(255,190,110,0)"]]); b.fillRect(1000, 274, 800, FT - 274);
}
const MOND = [452, 432];                              // Mitte des Fensterscheins auf dem Boden
/** Schaumstoff-Puzzlematte in Beere und Pflaume, jede Kante mit runder Nase; Mond- und Lampenschein liegen darauf */
function boden(b, R, feld) {
  const C1 = "#863f7c", C2 = "#7a3b79", ys = [330, 380, 450, 548, 684, 860], n = 8, w = W0 / n;
  b.fillStyle = C1; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); feld.pitch(C1);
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
  feld.fieldLines("rgba(255,236,246,.7)");
  b.fillStyle = "#4a2358"; b.fillRect(R.x0, FT - 6, R.x1 - R.x0, 8);
  feld.front();
}
/** Ganz vorn, im Schatten, damit Schuhe und Ball sich abheben (kl, kr: Ränder des Felds): Buntstift mit Kritzelspur links, Radiergummi und Murmel rechts, ein loses Puzzleteil neben seiner Lücke */
function vorn(b, kl, kr) {
  const col = "#b28537", hell = "#b29872";
  b.save(); b.translate(kl - 40, 700); b.globalAlpha = 0.6; b.strokeStyle = col; b.lineWidth = 7; b.beginPath(); b.moveTo(278, -12); for (let k = 0; k <= 40; k++) b.lineTo(284 + k * 4.4 + Math.sin(k * 0.62) * 13, -8 - Math.cos(k * 0.62) * 13); b.stroke(); b.globalAlpha = 1;
  b.rotate(-0.045); shape(b, box(-200, -23, 402, 46, 4), lin(b, -23, 23, [[0, hell], [0.34, hell], [0.36, col], [0.68, col], [0.7, shade(col, -0.22)], [1, shade(col, -0.22)]]), INK, 5);
  shape(b, c => { c.moveTo(202, -23); c.lineTo(278, 0); c.lineTo(202, 23); c.quadraticCurveTo(214, 14, 202, 8); c.quadraticCurveTo(216, 0, 202, -8); c.quadraticCurveTo(214, -14, 202, -23); c.closePath(); }, "#b2978c", INK, 5); shape(b, poly([[254, -8], [280, 0], [254, 8]]), col, INK, 3); b.restore();
  b.save(); b.translate(kr - 84, 696); b.rotate(0.07); shape(b, box(-92, -28, 220, 60, [16, 6, 6, 16]), "#b26c8a", INK, 5); inside(b, box(-92, -28, 220, 60, [16, 6, 6, 16]), () => { b.fillStyle = "rgba(255,255,255,.2)"; b.fillRect(-92, -24, 220, 10); b.fillStyle = "rgba(120,30,80,.25)"; b.fillRect(-92, 14, 220, 20); }); shape(b, box(-22, -31, 150, 66, 5), "#3458a2", INK, 5); b.fillStyle = "#6a81bc"; b.fillRect(-19, -26, 144, 9); b.fillStyle = "#b2a3a3"; stern(b, 17, 30, 5); b.restore();
  b.fillStyle = "#b26c8a"; for (const [x, y, r] of [[-206, 712, 5], [-196, 700, 3], [-222, 704, 3.5]]) punkt(b, kr + x, y, r);
  b.fillStyle = "rgba(20,8,50,.4)"; b.beginPath(); b.ellipse(kr - 276, 711, 32, 8, 0, 0, TAU); b.fill(); shape(b, ell(kr - 282, 688, 25), lin(b, 662, 714, [[0, "#69a0ab"], [1, "#1d6585"]]), INK, 5); b.strokeStyle = "#b28b3e"; b.lineWidth = 7; b.beginPath(); b.arc(kr - 270, 704, 24, 3.5, 5); b.stroke(); b.fillStyle = "rgba(255,255,255,.6)"; punkt(b, kr - 291, 679, 5);
  const p = c => { c.moveTo(-44, -30); c.lineTo(-11, -30); c.bezierCurveTo(-26, -52, 26, -52, 11, -30); c.lineTo(44, -30); c.lineTo(44, -9); c.bezierCurveTo(66, -22, 66, 22, 44, 9); c.lineTo(44, 30); c.lineTo(11, 30); c.bezierCurveTo(26, 10, -26, 10, -11, 30); c.lineTo(-44, 30); c.closePath(); };
  for (const [x, a, luecke] of [[M - 330, 0, 1], [M - 206, 0.42, 0]]) { b.save(); b.translate(x, 694); b.transform(1, 0, 0, 0.6, 0, 0); b.rotate(a); if (luecke) { shape(b, p, "#35194d", INK, 5); inside(b, p, () => { b.translate(0, 12); shape(b, p, "#4c2560", null); }); } else { b.save(); b.translate(0, 13); shape(b, p, "#6a2f5e", INK, 6); b.restore(); shape(b, p, "#8c4785", INK, 6); b.fillStyle = "rgba(255,255,255,.14)"; b.fillRect(-38, -25, 76, 6); } b.restore(); }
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
const fest = (c, key, r, draw) => blit(c, layer("kinderzimmer-w-" + key, ...r, b => {
  const T = b.getTransform(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, q = 7 * T.a; b.setTransform(T.a, 0, 0, T.d, T.e + Math.cos(a) * q, T.f + Math.sin(a) * q); draw(b); } b.setTransform(T);
  b.globalCompositeOperation = "source-in"; b.fillStyle = "#fff"; b.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); b.globalCompositeOperation = "source-over"; draw(b);
}));
/** Dasselbe Teil als ruhende Kulisse: ohne Rand, im Nachtton */
const matt = (c, key, r, draw) => blit(c, layer("kinderzimmer-m-" + key, ...r, b => { draw(b); b.globalCompositeOperation = "source-atop"; b.fillStyle = "rgba(52,44,112,.42)"; b.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); }));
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
const wolke = (c, x, y, r, a) => { const l = layer("kinderzimmer-wolke", -24, -24, 24, 24, b => { shape(b, ell(0, 0, 20), "#f4f2ff", NA, 3.5); b.fillStyle = "rgba(140,140,215,.4)"; punkt(b, 4, 6, 13); b.fillStyle = "#f4f2ff"; punkt(b, 0, 1, 13.5); }); c.globalAlpha = a; c.drawImage(l.cv, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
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
/** Die Murmel läuft vor jeder Ankündigung durch die Burg und schlägt die Glocke an: gelb = Rinne, rot = Zug */
function kette(c) {
  const P = [[398, 97], [96, 129], [86, 180], [404, 214], [428, 224]]; let laut = 9;
  for (let i = 0; i < 2; i++) murmel(c, BX + 398 - i * 33, 97 + i * 3.6, 2 + i, 16);
  if (!S.still) [S.rinne, S.zug].forEach((o, i) => {
    const n = o && rest(o); if (!n) return; const r = n - WARN; if (r <= 0) { laut = Math.min(laut, -r); return; } if (r > KETTE) return;
    const z = (1 - r / KETTE) * 2.6, k = z < 1.1 ? 0 : z < 1.35 ? 1 : z < 2.45 ? 2 : 3, f = k === 0 ? (z / 1.1) ** 1.3 : k === 1 ? (z - 1.1) / 0.25 : k === 2 ? ((z - 1.35) / 1.1) ** 1.2 : (z - 2.45) / 0.15; murmel(c, BX + mix(P[k][0], P[k + 1][0], f), mix(P[k][1], P[k + 1][1], f), i, 19);
  });
  const sw = S.calm ? 0 : S.goalT < 3 ? Math.sin(S.t * 14) * 0.4 : laut < 1.3 ? Math.sin(laut * 20) * Math.exp(-laut * 2) * 0.7 : 0;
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
  male(c, "lampe" + i, [LX - 230, LY - 480, LX + 230, LY - 20], b => { glow(b, LX, LY - 250, 225, TEAM_RGB[i], 0.75); schirm(b, o, u, s); }); c.globalAlpha = 1;
}
/** Lichterkette am oberen Bildrand links und rechts der Anzeige; bei Toren läuft eine langsame Welle in der Farbe des Schützen */
const KETTEN = [[-240, 560], [W0 - 560, W0 + 240]].map(([a, z]) => Array.from({ length: 21 }, (_, k) => [mix(a, z, k / 20), 4 + Math.abs(Math.sin(k / 20 * TAU)) * 24]));
const birne = (b, x, y, rgb) => { glow(b, x, y + 15, 38, rgb, 0.42); shape(b, box(x - 4, y, 8, 8, 2), "#26336e", null); shape(b, ell(x, y + 16, 8, 10.5), `rgb(${rgb})`, "#0f1842", 3); b.fillStyle = "rgba(255,255,255,.5)"; punkt(b, x - 2.5, y + 12, 2.2); };
function lichter(c, a, i) {
  const dy = S.y0 + 60, r = [-290, -10, W0 + 290, 90], jede = f => KETTEN.forEach(q => q.forEach(([x, y], k) => k % 2 && f(x, y, k >> 1)));
  male(c, "lichter", r, b => { b.strokeStyle = "#0f1842"; b.lineWidth = 4; for (const q of KETTEN) { b.beginPath(); q.forEach(([x, y]) => b.lineTo(x, y)); b.stroke(); } jede((x, y, k) => birne(b, x, y, ["232,178,84", "226,116,96", "104,190,172"][k % 3])); }, 0, dy);
  if (a > 0) for (const g of [0, 1]) { c.globalAlpha = a * clamp(0.65 + 0.6 * Math.sin((S.calm ? 1.2 : S.goalT) * 2.6 + g * Math.PI), 0, 1); male(c, "lichter" + g + i, r, b => jede((x, y, k) => k % 2 === g && birne(b, x, y, TEAM_RGB[i])), 0, dy); } c.globalAlpha = 1;
}
/** Papprakete: zündet mit dem Tor, steigt über den Bildrand und schwebt am Spielzeugfallschirm zurück auf ihren Platz */
function rakete(c, g) {
  const x = 1566, y = FT + 8, ruhig = S.calm || g >= JUBEL, u = ruhig ? 0 : clamp((g - 0.35) / 1.1, 0, 1), heim = !ruhig && g > 1.75, h = heim ? 1 - smooth((g - 1.75) / (JUBEL - 1.8)) : 0;
  const px = heim ? x + Math.sin(g * 3) * 22 * h : x - 90 * u * u, py = heim ? y - 660 * h : y - 820 * u ** 1.8, rot = heim ? Math.sin(g * 3) * 0.12 * h : -0.16 * smooth(u * 2);
  if (!ruhig && !heim && u > 0) for (let k = 1; k < 8; k++) { const w = u - k * 0.05; if (w < 0) break; wolke(c, x - 90 * w * w + (k % 2 ? 9 : -9), y - 820 * w ** 1.8, 16 + k * 2.6, 1 - k / 9); }
  if (py > -480) {
    c.save(); c.translate(px + (!ruhig && g < 0.35 ? Math.sin(g * 60) * 3 : 0), py); c.rotate(rot);
    if (h > 0) male(c, "schirmchen", [-104, -440, 104, -240], b => { b.strokeStyle = NA; b.lineWidth = 4; b.beginPath(); for (const d of [-90, -32, 32, 90]) { b.moveTo(d, -340); b.lineTo(0, -246); } b.stroke(); const p = q => { q.moveTo(-94, -340); q.bezierCurveTo(-90, -462, 90, -462, 94, -340); for (let k = 0; k < 3; k++) q.quadraticCurveTo(62.7 - k * 62.7, -364, 31.3 - k * 62.7, -340); q.closePath(); }; shape(b, p, "#ff5a4a", NA, 6); inside(b, p, () => { b.fillStyle = "#ffe9c4"; b.beginPath(); b.ellipse(0, -340, 31, 110, 0, 0, TAU); b.fill(); }); shape(b, p, null, NA, 6); });
    if (u > 0 && !heim) shape(c, q => { q.moveTo(-22, -22); q.quadraticCurveTo(-18, 26, 0, 58 + Math.sin(S.t * 17) * 8); q.quadraticCurveTo(18, 26, 22, -22); q.closePath(); }, "#ffc83a", NA, 5);
    male(c, "rakete", [-90, -262, 90, 14], b => {
      b.scale(0.62, 0.62); const p = q => { q.moveTo(-50, -30); q.bezierCurveTo(-96, -200, -50, -340, 0, -400); q.bezierCurveTo(50, -340, 96, -200, 50, -30); q.closePath(); };
      for (const d of [-1, 1]) shape(b, q => { q.moveTo(d * 46, -150); q.quadraticCurveTo(d * 120, -90, d * 104, -2); q.lineTo(d * 44, -44); q.closePath(); }, d < 0 ? "#f0584a" : "#b8405a", NA, 8);
      shape(b, p, linX(b, -80, 80, [[0, "#ffdc9c"], [0.4, "#efdccb"], [1, "#9a90be"]]), NA, 8); inside(b, p, () => { b.fillStyle = linX(b, -60, 60, [[0, "#ff7a56"], [1, "#c8405a"]]); b.fillRect(-90, -410, 180, 104); b.fillStyle = "#ffc845"; b.fillRect(-90, -100, 180, 24); b.fillStyle = "rgba(255,224,150,.75)"; b.fillRect(-64, -340, 15, 300); });
      shape(b, ell(0, -226, 38), "#ffc845", NA, 7); shape(b, ell(0, -226, 24), "#7cc4dc", NA, 5); shape(b, box(-40, -34, 80, 26, 6), "#4b5596", NA, 7);
    }); c.restore();
  }
  if (!ruhig && g < 2) for (let k = 0; k < 7; k++) { const q = clamp(g / 0.6 - k * 0.12, 0, 1), d = (k - 3) / 3; wolke(c, x + d * 96 * q, y - 6 - (1 - d * d) * 26 * q, (22 + (k % 3) * 8) * q + Math.sin(g * 5 + k) * 2, clamp((2 - g) * 2, 0, 1)); }
}
/** Zwei Wollmäuse neben dem Elefanten: ducken sich vor dem Ball, schauen dem Zug nach und hüpfen bei Toren */
function wollmaeuse(c) {
  const { ball: { x: bx, y: by }, zug } = S, lokOrt = zug && !zug.z.hold ? ort(zug, zug.z.s) : null, [zx, zy] = lokOrt ? [lokOrt.x, bodenY(lokOrt.tiefe) - 60] : [bx, by], up = Math.min(1, jubel());
  for (const [i, x0, r] of [[0, M - 356, 34], [1, M + 352, 30]]) {
    const x = x0 + (i ? 44 : -30) * up, y = FT - 18, nah = clamp(1.4 - Math.hypot(bx - x, by - y) / 220, 0, 1) * (1 - up), hop = S.calm ? 0 : Math.abs(Math.sin(S.t * 6 + i)) * 58 * up, dx = clamp((zx - x) / 200, -1, 1) * 4.4, dy = clamp((zy - y) / 200, -1, 1) * 4.4;
    c.save(); c.translate(x, y + r - hop); c.scale(1 + nah * 0.2, 1 - nah * 0.38); c.translate(0, -r);
    male(c, "maus" + i, [-50, -50, 50, 50], b => { const f = q => { for (let k = 0; k <= 26; k++) { const a = k / 26 * TAU, s = r + (k % 2 ? 9 : 0); q.lineTo(Math.cos(a) * s, Math.sin(a) * s * 0.9); } q.closePath(); }; shape(b, f, i ? "#ffdc6e" : "#86e6c2", NA, 4.5); b.fillStyle = "rgba(255,255,255,.35)"; punkt(b, -6, -11, r * 0.55); for (const d of [-1, 1]) shape(b, ell(d * 12, -4, 11), "#fffaf0", NA, 3); b.strokeStyle = NA; b.lineWidth = 3.5; b.beginPath(); b.arc(0, 10, 6.5, 0.3, Math.PI - 0.3); b.stroke(); });
    c.fillStyle = NA; c.beginPath(); for (const d of [-12, 12]) { c.moveTo(d + dx + 5, dy - 4); c.arc(d + dx, dy - 4, 5, 0, TAU); } c.fill(); c.restore();
  }
}
// ---------- Schlummi, der Plüschelefant ----------
const SITZ = FT + 38;                                 // sitzt vor dem hinteren Gleis, der Zug fährt hinter ihm durch
const E1 = "#a4c1f2", E2 = "#7f9fdf", E3 = "#5674bf", EL = "#1b2a66";
/** Mondlicht an der Kante bei xa, warmes Gegenlicht der Lampe an der Kante bei xb */
const kante = (b, p, xa, xb, kalt = 0.5, warm = 1, lw = 24) => inside(b, p, () => { b.lineWidth = lw; b.setLineDash([]); b.strokeStyle = linX(b, xa, xb, [[0, `rgba(205,232,255,${kalt})`], [0.28, "rgba(205,232,255,0)"], [0.66, "rgba(255,176,92,0)"], [1, `rgba(255,186,104,${warm})`]]); b.beginPath(); p(b); b.stroke(); });
const naht = (b, a = 0.5) => { b.setLineDash([12, 9]); b.lineWidth = 4; b.strokeStyle = `rgba(255,255,255,${a})`; };
/** Rüssel entlang einer Bézierkurve, vorn w0, hinten w1 breit, runde Spitze. Um die Wurzel (rx, ry) laufen Kontur und Fläche in die Stirn aus; rosa blendet die helle Unterseite auf der Seite m ein */
const RU = "#85a4e2", RN = 16;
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
  c.strokeStyle = wurzel("27,42,102", 1); c.lineWidth = 12; c.stroke(); c.fillStyle = wurzel("133,164,226", 1); c.fill();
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
  const x = M, y = SITZ; b.fillStyle = "rgba(20,10,50,.55)"; b.beginPath(); b.ellipse(x - 14, y + 8, 356, 21, 0, 0, TAU); b.fill();
  for (const d of [-1, 1]) { const q = ell(x + d * 176, y - 46, 96, 62, d * 0.2); shape(b, q, lin(b, y - 110, y, [[0, E2], [1, E3]]), EL, 7); kante(b, q, x - 280, x + 280, 0.4, 0.9); }
  const p = c => { c.moveTo(x - 226, y + 6); c.bezierCurveTo(x - 246, y - 110, x - 176, y - 200, x, y - 200); c.bezierCurveTo(x + 176, y - 200, x + 246, y - 110, x + 226, y + 6); c.closePath(); };
  shape(b, p, lin(b, y - 190, y, [[0, "#3d549c"], [0.45, "#6f90d4"], [1, E3]]), EL, 7); kante(b, p, x - 240, x + 240, 0.4, 0.9);
  inside(b, p, () => { b.fillStyle = lin(b, y - 126, y, [[0, "#6a80c4"], [0.4, "#93a8dd"], [0.75, "#859bd4"], [1, "#657fc2"]]); b.beginPath(); b.ellipse(x, y - 6, 134, 124, 0, 0, TAU); b.fill(); }); naht(b, 0.35); b.beginPath(); b.ellipse(x, y - 6, 119, 111, 0, Math.PI, TAU); b.moveTo(x, y - 116); b.lineTo(x, y); b.stroke();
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
let PFOTE = [];                                       // Lage der Vorderpfoten; obs zeichnet sie vor die Bahn
const pfote = (c, e) => male(c, "pfote" + e, [-46, -42, 46, 42], b => { const p = ell(0, 0, 37, 32); shape(b, p, lin(b, -32, 32, [[0, E1], [1, E2]]), EL, 6); kante(b, p, e < 0 ? -40 : -300, e < 0 ? 300 : 40, 0.6, 1, 14); for (const d of [-1, 0, 1]) shape(b, ell(d * 17, 18 - Math.abs(d) * 4, 7, 8), "#fbe3e6", EL, 3); }, ...PFOTE[e < 0 ? 0 : 1]);
/** Arm von der Schulter bis zur Pfote; Kontur und Fläche laufen an der Schulter weich in den Körper aus */
function arm(c, e, [x, y]) {
  const g = (rgb, a) => lin(c, 212, 262, [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},${a})`]]), weg = (dx, dy) => { c.beginPath(); c.moveTo(M + e * 118 + dx, 214 + dy); c.bezierCurveTo(M + e * 206 + dx, 200 + dy, M + e * 222 + dx, y + 14 + dy, x + dx, y + dy); c.stroke(); };
  c.lineCap = "round"; for (const [rgb, a, lw, dx, dy] of [["27,42,102", 1, 72, 0, 0], ["127,159,223", 1, 60, 0, 0], e > 0 ? ["255,186,104", 0.8, 6, 21, -11] : ["205,226,255", 0.6, 6, -21, -11]]) { c.strokeStyle = g(rgb, a); c.lineWidth = lw; weg(dx, dy); }
}
let AUF = null;                                       // Haltung des laufenden Bilds für Körper und Kopf
/** Was Schlummi gerade tut: next Seite der kommenden Bewegung, warn ihre Ansage 0 bis 1, cur Seite der letzten */
function vorhaben() {
  const { rinne, zug } = S;
  if (rinne) return { warn: rinne.z.warn, cur: rinne.z.dir, next: rinne.z.dir ? -rinne.z.dir : rinne.z.sg };
  return zug ? { warn: zug.z.warn, cur: 0, next: -zug.z.dir } : { warn: 0, cur: 0, next: 1 };
}
/** Oberkante der Rinne; schläft Schlummi, hängt sie tiefer */
const rinneY = o => o.hoch + (1 - S.wach) * 22;
/** Körper, Füße und Arme. Beim Tor lacht er unter dem Band: Kinn am Boden, Pfoten trommeln (hoch 0). Ist das Band weg, richtet er sich auf (hoch 1) */
function schlummi(c) {
  const { t, goalT: g, calm, wach: k, rinne: o, kopfK: hs, kopfY: ruhe } = S, H = vorhaben(), up = jubel(), hoch = calm ? 0 : smooth((g - 1.85) / 0.4), warn = H.warn * k, schwung = calm ? 0 : Math.sin(g * 6.5), hier = Math.min(1, up);
  const nx = clamp((S.ball.x - M) / 900, -1, 1), dip = o && !calm ? nachwippen(seit(o)) : 0;
  const hy = mix(ruhe + (calm ? 0 : Math.sin(t * 1.5) * 3) + (1 - k) * 7 + dip * 5, mix(flach ? 366 : 296, ruhe - (flach ? 0 : 34), hoch), up) - Math.abs(schwung) * 15 * hier;
  AUF = { H, k, dip, up, hier, hoch, warn, schwung, hs, hx: M + nx * 12 + (flach ? (S.goalI ? 120 : -120) * hier * (1 - hoch) : 0), hy, tilt: nx * 0.05 * k + schwung * 0.05 * up };
  male(c, "koerper", [M - 380, SITZ - 230, M + 380, SITZ + 34], koerper);
  for (const e of [-1, 1]) male(c, "fuss" + e, [-88, -82, 88, 82], b => fuss(b, e), M + e * 232, SITZ - 60 - (up > 0 && !calm ? Math.abs(Math.sin(g * 6.5 + (e > 0 ? 1.5 : 0))) * 22 * up : 0));
  // Die Pfoten halten die Bahn an beiden Enden, ruhen sonst auf dem Bauch; die auf der kommenden Seite drückt schon
  const a = o ? o.z.a : 0, L = o ? o.w / 2 - 16 : 0;
  PFOTE = [-1, 1].map(e => {
    const [x, y] = o ? [M + e * L * Math.cos(a) - 40 * Math.sin(a), rinneY(o) + e * L * Math.sin(a) + 40 * Math.cos(a) + (H.next === e ? warn * 6 : 0)] : [M + e * 164, 304], takt = calm ? 0 : Math.max(0, e * Math.sin(g * 9));
    return [mix(x, AUF.hx + e * mix(flach ? 200 : 224, 272, hoch), hier), mix(y, mix(flach ? 440 : 390, 206, hoch) - takt * 34, hier)];
  });
  const sicht = 1 - hier * (1 - hoch); if (sicht > 0.02) { c.globalAlpha = sicht; for (const e of [-1, 1]) arm(c, e, PFOTE[e < 0 ? 0 : 1]); c.globalAlpha = 1; }   // liegt er, verdeckt der Kopf die Arme
  if (!o) for (const e of [-1, 1]) pfote(c, e);
}
/** Kopf mit Ohren, Mütze, Gesicht und Rüssel; liefert die Rüsselspitze */
function schlummiKopf(c) {
  const { t, goalT: g, goalI: i, calm, ball: { x: bx, y: by } } = S, { H, k, dip, up, hier, hoch, warn, schwung, hs, hx, hy, tilt } = AUF, d = i ? 1 : -1;
  c.save(); c.translate(hx, hy); c.rotate(tilt); c.scale(hs, hs);
  // Ohren hören zum Ball; das Ohr auf der kommenden Seite geht hoch, bei Toren flattern beide
  for (const e of [-1, 1]) {
    const nah = clamp(1 - Math.hypot(bx - (M + e * 280), by - 90) / 420, 0, 1) * k, hebt = H.next === e ? warn : 0, fl = calm ? 0 : up * Math.sin(g * 13), atem = calm ? 0 : Math.sin(t * 1.1 + e) * 0.025;
    c.save(); c.translate(e * 128, -4); c.rotate(e * (0.05 * (1 - k) + atem - nah * 0.09 - hebt * 0.26 - up * 0.2 - fl * 0.1)); c.scale(0.9 + nah * 0.07 + hebt * 0.08 + up * 0.1 + fl * 0.08, 1); male(c, "ohr" + e, [e < 0 ? -310 : -40, -200, e < 0 ? 40 : 310, 200], b => ohr(b, e)); c.restore();
  }
  // Mütze schwingt am Bund, der Bommel hängt nach; im flachen Bild liegt sie seitlich
  const sw = calm ? 0 : Math.sin(t * 1.25) * 0.02 + dip * 0.05 + up * Math.sin(g * 6.5 - 0.8) * 0.12, [zx, zy] = zipfel();
  c.save(); c.translate(0, -104); c.rotate(sw); c.translate(0, 104); male(c, "muetze" + flach, [-140, -270, 370, 20], muetze);
  male(c, "bommel", [-36, -36, 36, 36], b => { shape(b, ell(0, 0, 27), "#f3e4d2", EL, 6); kante(b, ell(0, 0, 27), -30, 27, 0, 1, 14); b.fillStyle = "rgba(170,130,160,.3)"; punkt(b, -3, 7, 13); }, zx + sw * 90, zy + 14 + Math.abs(sw) * 30); c.restore();
  male(c, "kopf", [-180, -170, 180, 146], kopf); male(c, "bund", [-150, -190, 150, -70], bund);
  gesicht(c, bx, by, d); c.restore();
  // Rüssel: ruht auf dem Bauch, zeigt zur tiefen Seite der Bahn; ohne Bahn hält er die Signalkelle, beim Tor trompetet er
  const q = hs / 0.88, kelle = !S.rinne && !!S.zug, z = kelle ? H.next * smooth(warn * 3) : mix(H.cur, H.next, smooth(warn)), ruh = [[hx - 4, hy + 92 * q], [hx + 40, hy + 146 * q], [hx - 58, hy + 128 * q]];
  const halt = kelle ? [[hx + z * 14, hy + 96 * q], [hx + z * 130 * q, hy + 196 * q], [hx + z * 214 * q, hy + 104 * q]] : [[hx - z * 14, hy + 96 * q], [hx + z * 48 * q, hy + 158 * q], [hx + z * 92 * q, hy + (84 - dip * 22) * q]];
  const oben = [[hx + d * 14 * q, hy + 92 * q], [hx + d * 214 * q, hy + 112 * q], [hx + d * 212 * q, hy + (mix(-22, -112, hoch) + schwung * 9) * q]], v = Math.min(up, 1.08), kk = smooth(k) * Math.min(1, Math.abs(z)), pt = ruh.map((a, n) => [0, 1].map(e => mix(mix(a[e], halt[n][e], kk), oben[n][e], v)));
  if (kelle && up < 0.05) signalkelle(c, pt[2], Math.min(1, warn * 4) * kk, S.zug.z.dir, q);
  schlauch(c, [[hx, hy + 6 * q], ...pt], 62 * q, (46 + v * 4) * q, hx, hy + 2 * q, d < 0 ? 0.88 : 0.12, hier);
  c.save(); c.translate(hx, hy); c.rotate(tilt); c.scale(q, q); male(c, "falten", [-40, -30, 40, 40], b => { b.strokeStyle = "rgba(27,42,102,.5)"; b.lineWidth = 4; b.beginPath(); for (const [y, r] of [[-12, 13], [3, 19], [19, 24]]) { b.moveTo(-r, y); b.quadraticCurveTo(0, y + 7, r, y); } b.stroke(); }); c.restore();
  if (v > 0.05) { // Trompetenöffnung mit Schallbögen
    const [x, y] = pt[2]; c.save(); c.translate(x, y - 16 * q); c.rotate(d * 0.12); c.scale(v * q, v * q); male(c, "trichter", [-60, -30, 60, 34], b => { shape(b, p => { p.moveTo(-27, 26); p.quadraticCurveTo(-30, 6, -46, -4); p.lineTo(46, -4); p.quadraticCurveTo(30, 6, 27, 26); }, RU, EL, 6); shape(b, ell(0, -4, 46, 17), "#f9b3c0", EL, 6); shape(b, ell(0, -4, 27, 8), "#8c3d68", null); });
    if (!calm) for (let n = 0; n < 2; n++) { const f = (g * 0.9 + n / 2) % 1; c.strokeStyle = `rgba(255,255,255,${(1 - f) * 0.8})`; c.lineWidth = 7; c.beginPath(); c.arc(0, 10, 66 + f * 60, -2.2, -0.94); c.stroke(); } c.restore();
  }
  if (k < 0.35 && up < 0.05 && !S.still) zzz(c, hx + 252 * q, hy - 96 * q);
  return pt[2];
}
/** Augen aus Filz und Knopf: schläft bis zum Anpfiff, danach große runde Augen; ab und zu gähnt er */
function gesicht(c, bx, by, d) {
  const { t, calm } = S, { H, k, up, hier, warn, hx, hy } = AUF, wo = t % 11;
  const nahe = clamp(1.25 - Math.hypot(bx - M, by - 200) / 330, 0, 1), w = Math.max(nahe, warn, hier), gz = calm || w > 0.35 || k < 1 || wo < 8 || wo > 9.7 ? 0 : clamp(Math.sin((wo - 8) / 1.7 * Math.PI) * 1.6, 0, 1);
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
}
/** Kelle des Zugführers: hängt am Rüssel, vor der Durchfahrt hebt er sie; der Pfeil zeigt, wohin der Zug fährt */
function signalkelle(c, [x, y], an, dir, q) {
  c.save(); c.translate(x, y); c.rotate(mix(Math.PI * 0.94, 0, smooth(an))); c.scale(q, q);
  male(c, "kelle" + (an > 0.5 ? dir : 0), [-56, -132, 56, 20], b => {
    shape(b, box(-6, -56, 12, 70, 5), "#f0b765", EL, 5);
    if (an > 0.5) { shape(b, ell(0, -80, 44), "#fff", INK, 5); shape(b, ell(0, -80, 35), "#ff3b4e", INK, 4); b.translate(0, -80); b.scale(dir, 1); shape(b, poly([[-20, -7], [0, -7], [0, -19], [22, 0], [0, 19], [0, 7], [-20, 7]]), "#fff", null); }
    else { shape(b, ell(0, -80, 40), "#f3e4d2", EL, 5); shape(b, ell(0, -80, 30), "#46a878", EL, 4); b.fillStyle = "#d8f5dd"; stern(b, 16, 0, -79, Math.PI); }
  }); c.restore();
}
/** Alles, was bei Toren vor der abgelegten Bahn liegt; sonst zeichnet mid es hinter ihr */
function szene(c) {
  const spitze = schlummiKopf(c); if (AUF.hier > 0.02) for (const e of [-1, 1]) pfote(c, e);
  if (S.goalT < JUBEL && S.fein && !S.calm) trompete(c, spitze);
}
const zzz = (c, x, y) => { for (let n = 0; n < 3; n++) { const q = S.calm ? (n + 1) / 4 : (S.t * 0.3 + n / 3) % 1; male(c, "z", [-20, -20, 20, 20], b => { const f = () => { b.beginPath(); b.moveTo(-10, -11); b.lineTo(10, -11); b.lineTo(-10, 11); b.lineTo(10, 11); b.stroke(); }; b.strokeStyle = NA; b.lineWidth = 13; f(); b.strokeStyle = "#dfe8ff"; b.lineWidth = 6; f(); }, x + q * 60, y + Math.sin(q * 9) * 8 - q * 110); } };

// ---------- Murmelbahn ----------
/** Brett mit Oberkante auf y 0 (dort rollt der Ball), im Schlitz darunter drei Murmeln; h halbe Länge */
function brett(b, h) {
  shape(b, box(-h, 0, h * 2, 42, [4, 4, 16, 16]), lin(b, 0, 42, [[0, "#fff0c8"], [0.24, "#ffe9b8"], [0.26, "#f7cd8c"], [0.7, "#eeb872"], [1, "#d3914c"]]), INK, 5);
  shape(b, box(-h + 20, 13, h * 2 - 40, 21, 10), lin(b, 13, 34, [[0, "#8a4a2c"], [1, "#c27c46"]]), INK, 3.5);
  for (const d of [-1, 1]) { const col = d < 0 ? "#ffc62e" : "#3fb868"; shape(b, box(d * h - 13, -3, 26, 50, [6, 6, 12, 12]), linX(b, d * h - 13, d * h + 13, [[0, shade(col, 0.25)], [0.4, col], [1, shade(col, -0.2)]]), INK, 5); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); box(d * h - 7, 5, 6, 26, 3)(b); b.fill(); }
}
function malRinne(c, o) {
  const { a, dir, warn, sg } = o.z, h = o.w / 2, p = a / o.amp, hz = seit(o), next = dir ? -dir : sg, dx = S.ball.x - M, y = rinneY(o), r = [-h - 28, -20, h + 28, 62], zit = S.calm ? 0 : warn * Math.sin(S.t * 21) * 0.008;
  c.save(); c.translate(M, y); c.rotate(a + zit); weckt(c, "rinne" + o.w, dir ? 1 : 0, r, b => brett(b, h));
  for (let j = 0; j < 3; j++) murmel(c, mix(j * 23 - h + 34, h - 34 - (2 - j) * 23, (p + 1) / 2), 23.5, j, 10);
  c.restore();
  if (hz < 0.5 && !S.calm && Math.abs(dx) < h) for (const e of [-1, 0, 1]) wolke(c, M + dx + e * (22 + hz * 70), y + dx * Math.tan(a) - 10 - hz * (e ? 26 : 60), 11 + hz * 14, 1 - hz * 2);
  pfeil(c, M + next * (h + 58), o.hoch + 16, Math.PI / 2 - next * 0.35, warn, 1.45);
}

// ---------- Holzeisenbahn ----------
const HINTEN = FT + 26, bodenY = d => G - d * (G - HINTEN), gross = d => 1 - 0.22 * d;   // d: 0 vorn auf dem Feld, 1 hinten an der Wand
/** Ort auf der Strecke, s Weg der Lok seit der Abfahrt: x, tiefe, r Blickrichtung quer (-1 bis 1), kommt auf uns zu; null: hinter Schlummi */
function ort(o, s) {
  const L = o.lauf * mass(), kv = L + KL, d = o.z.dir; let x, r = 1;
  if (s <= 0 || s >= 4 * L + 2 * KL) return null;
  if (s < L) { x = -s; r = -1; } else if (s < kv) { const w = (s - L) / KURVE; x = -L - KURVE * Math.sin(w); r = -Math.cos(w); } else if (s < kv + 2 * L) x = s - kv - L;
  else if (s < 2 * kv + L) { const w = (s - kv - 2 * L) / KURVE; x = L + KURVE * Math.sin(w); r = Math.cos(w); } else { x = 2 * kv + 2 * L - s; r = -1; }
  return { x: M + d * x, tiefe: (1 - r) / 2, r: r * d, kommt: s < kv + L };
}
/** Holzgleis als Oval: Schwellen und zwei kühle Schienen (Schuhe und Laufringe heben sich ab) */
function gleis(b, L) {
  const ring = (dx, y0, y1) => ({ L, x: KURVE + dx, y: (y0 + y1) / 2, h: (y0 - y1) / 2 }), A = ring(13, G + 17, HINTEN - 5), I = ring(-13, G - 1, HINTEN + 6);
  const punktAuf = (k, s) => { const u = k.L * 2, l = KL; if (s < u) return [M - k.L + s, k.y + k.h]; if (s < u + l) { const w = Math.PI / 2 - (s - u) / KURVE; return [M + k.L + Math.cos(w) * k.x, k.y + Math.sin(w) * k.h]; } if (s < 2 * u + l) return [M + k.L - (s - u - l), k.y - k.h]; const w = -Math.PI / 2 - (s - 2 * u - l) / KURVE; return [M - k.L + Math.cos(w) * k.x, k.y + Math.sin(w) * k.h]; };
  const um = 4 * L + 2 * KL, n = Math.round(um / 50); b.beginPath();
  for (let i = 0; i < n; i++) { const s = i * um / n, [a0, a1, i0, i1] = [punktAuf(A, s), punktAuf(A, s + 24), punktAuf(I, s), punktAuf(I, s + 24)], aus = (p, q) => [mix(p[0], q[0], -0.4), mix(p[1], q[1], -0.4)]; poly([aus(a0, i0), aus(a1, i1), aus(i1, a1), aus(i0, a0)])(b); }
  b.lineWidth = 6; b.strokeStyle = "#3a1c4e"; b.stroke(); b.fillStyle = "#9a6a88"; b.fill();
  for (const k of [A, I]) { b.beginPath(); b.moveTo(M - L, k.y + k.h); b.lineTo(M + L, k.y + k.h); b.ellipse(M + L, k.y, k.x, k.h, 0, Math.PI / 2, -Math.PI / 2, true); b.lineTo(M - L, k.y - k.h); b.ellipse(M - L, k.y, k.x, k.h, 0, -Math.PI / 2, -Math.PI * 1.5, true); for (const [lw, col] of [[9, "#3a1c4e"], [5, "#b796c6"], [2, "#e6d0ec"]]) { b.lineWidth = lw; b.strokeStyle = col; b.stroke(); } }
}
const malGleis = (c, o) => { const L = o.lauf * mass(), x = L + KURVE + 40; male(c, "gleis" + Math.round(L), [M - x, HINTEN - 30, M + x, G + 40], b => gleis(b, L)); };

// Wagen von der Seite (Fahrt nach rechts) und von vorn oder hinten; Oberkanten wie UMRISS in mechanik.js
const ZR = [-92, -138, 104, 18], RAD = (b, x, r) => { shape(b, ell(x, -r, r), "#ffd02e", INK, 4.5); shape(b, ell(x, -r, r * 0.36), "#fff1cf", INK, 3); };
const ART = { lok: 0, wuerfel: 1, dreieck: 2, bogen: 3 }, FARBE = ["#ff4d43", "#ffc42e", "#26b978", "#2f8cf0"];
/** Zeichen auf der Ladung: so wirft sie den Ball ab */
const winke = (b, x, y, rot, q = 1) => { b.save(); b.translate(x, y); b.rotate(rot); b.scale(q, q); b.strokeStyle = "#fff6e0"; b.lineWidth = 9; b.beginPath(); b.moveTo(-6, -13); b.lineTo(8, 0); b.lineTo(-6, 13); b.stroke(); b.restore(); };
const LADUNG = [null,
  b => { klotz(b, -51, -104, 102, 68, FARBE[1], null, INK); b.fillStyle = "rgba(150,70,10,.28)"; b.beginPath(); box(-24, -94, 48, 48, 8)(b); b.fill(); winke(b, 0, -78, -Math.PI / 2, 1.1); winke(b, 0, -60, -Math.PI / 2, 1.1); },
  b => { shape(b, poly([[-54, -38], [-54, -50], [0, -114], [54, -50], [54, -38]]), FARBE[2], INK, 5); b.fillStyle = "rgba(255,255,255,.45)"; b.beginPath(); poly([[-42, -53], [-2, -101], [-2, -89], [-31, -53]])(b); b.fill(); winke(b, -19, -58, Math.PI, 0.8); winke(b, 19, -58, 0, 0.8); },
  b => { const p = q => { q.moveTo(-53, -38); q.lineTo(-53, -54); q.quadraticCurveTo(-34, -88, 0, -88); q.quadraticCurveTo(34, -88, 53, -54); q.lineTo(53, -38); q.closePath(); }; shape(b, p, FARBE[3], INK, 5); b.strokeStyle = "rgba(255,255,255,.5)"; b.lineWidth = 6; b.beginPath(); b.moveTo(-40, -61); b.quadraticCurveTo(-26, -78, 0, -79); b.stroke(); winke(b, -12, -58, 0, 0.8); winke(b, 12, -58, 0, 0.8); }];
const AUGL = [22, 46];
function lok(b) {
  shape(b, poly([[52, -28], [86, -1], [50, -1]]), "#ffd02e", INK, 5); shape(b, box(-60, -38, 118, 22, 6), "#2456c8", INK, 5);
  shape(b, box(-54, -86, 48, 52, 6), FARBE[0], INK, 5); shape(b, box(-62, -98, 64, 17, 7), "#ffd02e", INK, 5); shape(b, box(-43, -75, 26, 26, 5), "#ffeeb0", INK, 4);
  shape(b, poly([[6, -76], [0, -106], [32, -106], [26, -76]]), "#2456c8", INK, 5); shape(b, box(-10, -86, 76, 54, 24), FARBE[0], INK, 5); b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); box(6, -80, 38, 6, 3)(b); b.fill();
  for (const x of AUGL) shape(b, ell(x, -62, 12, 14), "#fff", INK, 3.5);
  b.strokeStyle = INK; b.lineWidth = 4; b.beginPath(); b.arc(35, -46, 7, 0.2, Math.PI - 0.2); b.stroke(); RAD(b, -36, 17); RAD(b, 6, 13); RAD(b, 38, 13);
}
function wagen(b, art) {
  if (!art) { lok(b); return; }
  shape(b, box(58, -30, 18, 8, 3), "#5b3a2a", INK, 3.5); LADUNG[art](b); shape(b, box(-56, -42, 112, 26, 6), "#f2b46a", INK, 5); b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(-49, -38, 98, 5); RAD(b, -32, 14); RAD(b, 32, 14);
}
/** Derselbe Wagen in der Kurve: Stirnseite, die Lok mit Gesicht oder Führerhaus */
function stirn(b, art, kommt) {
  for (const x of [-26, 26]) shape(b, box(x - 8, -26, 16, 27, 5), "#ffd02e", INK, 4.5);
  if (art) { const h = [0, 104, 114, 88][art]; shape(b, box(-36, -h, 72, h - 34, art === 1 ? 7 : [16, 16, 4, 4]), linX(b, -36, 36, [[0, shade(FARBE[art], 0.12)], [1, shade(FARBE[art], -0.16)]]), INK, 5); b.fillStyle = "rgba(255,255,255,.35)"; b.fillRect(-26, -h + 7, 52, 6); shape(b, box(-42, -42, 84, 24, 6), "#f2b46a", INK, 5); return; }
  shape(b, box(-44, -40, 88, 24, 6), "#2456c8", INK, 5);
  if (!kommt) { shape(b, box(-36, -88, 72, 52, 6), FARBE[0], INK, 5); shape(b, box(-20, -76, 40, 24, 5), "#ffeeb0", INK, 4); shape(b, box(-43, -98, 86, 17, 7), "#ffd02e", INK, 5); return; }
  shape(b, poly([[-10, -84], [-15, -112], [15, -112], [10, -84]]), "#2456c8", INK, 5); shape(b, ell(0, -62, 36, 34), FARBE[0], INK, 5); for (const x of [-14, 14]) { shape(b, ell(x, -66, 12, 14), "#fff", INK, 3.5); b.fillStyle = INK; punkt(b, x, -64, 5.5); }
  b.strokeStyle = INK; b.lineWidth = 4; b.beginPath(); b.arc(0, -48, 9, 0.2, Math.PI - 0.2); b.stroke(); shape(b, poly([[-34, -24], [34, -24], [24, 0], [-24, 0]]), "#ffd02e", INK, 5);
}
/** Lichtkegel der Lok, blass genug für die Köpfe davor */
const kegel = (c, d, a) => { c.save(); c.scale(d, 1); c.globalAlpha = a; male(c, "kegel", [0, -160, 360, 30], b => { b.fillStyle = linX(b, 60, 350, [[0, "rgba(255,222,96,.7)"], [0.4, "rgba(255,222,96,.3)"], [1, "rgba(255,226,120,0)"]]); b.beginPath(); poly([[60, -66], [350, -140], [350, 20], [60, -46]])(b); b.fill(); }); c.restore(); };
/** Wagen zeichnen, die hinteren zuerst. nur(tiefe): welche in diesem Durchgang */
function malWagen(c, o, nur) {
  const hz = seit(o), teile = o.ladung.map((k, i) => ({ art: ART[k], i, ...ort(o, o.z.s - i * ABSTAND) })).filter(q => q.x !== undefined && nur(q.tiefe)).sort((a, b) => b.tiefe - a.tiefe);
  const nah = hz < 0.7 && !S.calm ? teile.reduce((m, q) => (Math.abs(q.x - S.ball.x) < Math.abs((m?.x ?? 1e9) - S.ball.x) ? q : m), null) : null;
  if (!S.calm && S.fein) for (let k = 5; k > 0; k--) { // Rauch bleibt hinter dem Schornstein zurück
    const f = (S.t * 1.1) % 1, q = ort(o, o.z.s + 14 - (k - 1 + f) * 34); if (q && nur(q.tiefe)) wolke(c, q.x, bodenY(q.tiefe) - (116 + (k - 1 + f) * 13) * gross(q.tiefe), (12 + (k + f) * 4) * gross(q.tiefe), 1 - (k - 1 + f) / 5);
  }
  for (const q of teile) {
    const g = gross(q.tiefe), hart = o.z.hold ? 0 : clamp((0.2 - q.tiefe) / 0.12, 0, 1), seite = Math.abs(q.r) > 0.42, f = q === nah ? Math.sin(hz * 22) * Math.exp(-hz * 6) : 0, hop = S.calm ? 0 : Math.abs(Math.sin(S.t * 9 + q.i)) * 1.8, dir = q.r < 0 ? -1 : 1;
    c.save(); c.translate(q.x, bodenY(q.tiefe) + 3); c.scale(g, g); c.fillStyle = "rgba(30,8,50,.4)"; c.beginPath(); c.ellipse(0, 1, seite ? 66 : 46, 8, 0, 0, TAU); c.fill();
    if (!q.i && seite && S.fein && !o.z.hold) kegel(c, dir, 0.75 * (1 - q.tiefe));
    c.translate(0, -hop); c.scale((seite ? dir * (0.45 + 0.55 * Math.abs(q.r)) : 1) * (1 + f * 0.1), 1 - f * 0.22);
    const malen = b => (seite ? wagen(b, q.art) : stirn(b, q.art, q.kommt)), key = "wagen" + q.art + (seite ? "" : q.kommt ? "v" : "h");
    if (hart < 1) male(c, key, ZR, malen); if (hart > 0) { c.globalAlpha = hart; fest(c, key, ZR, malen); c.globalAlpha = 1; }
    if (!q.i && seite) { const px = clamp((S.ball.x - q.x) * dir / 160, -1, 1) * 4.5, py = clamp((S.ball.y - G + 60) / 160, -1, 1) * 5; c.fillStyle = INK; for (const x of AUGL) punkt(c, x + px, -62 + py, 5.5); }
    c.restore();
  }
}
/** Der Zug kommt gleich nach vorn: rote Winkel laufen von seiner Seite aus das Gleis entlang, ein Pfeil zeigt die Fahrtrichtung */
function ansage(c, o) {
  const { warn, dir } = o.z, L = o.lauf * mass(); if (!(warn > 0)) return;
  c.beginPath(); for (let k = 0; k < 10; k++) { if (k / 10 > warn * 1.2) break; const x = M + dir * (mix(-L + 20, L - 20, k / 9)); c.moveTo(x - dir * 9, G - 1); c.lineTo(x + dir * 8, G + 8); c.lineTo(x - dir * 9, G + 17); } c.strokeStyle = INK; c.lineWidth = 15; c.stroke(); c.strokeStyle = "#ff3b4e"; c.lineWidth = 8; c.stroke();
  pfeil(c, M - dir * (L - 10), G - 196, dir > 0 ? 0 : Math.PI, clamp(warn * 5, 0, 1), 1.3);
}
/** Bauklotz bis zum Boden, auf den man springt */
function malKlotz(c, o, x) {
  const w = o.w, h = G - o.y, l = x < M;
  c.save(); c.translate(x, 0); fest(c, "klotz" + l, [-w / 2 - 14, o.y - 14, w / 2 + 14, G + 20], b => { klotz(b, -w / 2, o.y, w, h + 6, l ? "#ffc62e" : "#3fb868", l ? stern : herz, INK); }); c.restore();
}
/** Schlummi und was hinter ihm fährt. Liegt er beim Jubel vorn, zeichnet obs seinen Kopf erst nach der Bahn */
function aufbau(c) {
  if (S.zug) { malGleis(c, S.zug); malWagen(c, S.zug, d => d > 0.5); }
  schlummi(c); if (AUF.hier <= 0.02 || !(S.rinne || S.zug)) szene(c);
}

// ---------- Torjubel ----------
// Der Rüssel trompetet Knöpfe, Stifte, Söckchen, Klötzchen und Sterne
const FLUG = (() => { const r = rng(91); return Array.from({ length: 22 }, (_, k) => [r(-1, 1), r(0.5, 1), r(0, TAU), 0.3 + k * 0.055, k % 5, r(1.3, 2)]); })();
const DING = [
  (b, col) => { shape(b, ell(0, 0, 19), col, INK, 4); shape(b, ell(0, 0, 12), null, "rgba(10,18,48,.35)", 3); b.fillStyle = INK; for (const x of [-4.5, 4.5]) for (const y of [-4.5, 4.5]) punkt(b, x, y, 2.6); },
  b => { shape(b, box(-26, -7, 38, 14, 2), "#5fd08a", INK, 4); shape(b, poly([[12, -7], [28, 0], [12, 7]]), "#f0cfa0", INK, 4); shape(b, box(-32, -7, 9, 14, 3), "#ff9fb4", INK, 4); },
  (b, col) => { shape(b, c => { c.moveTo(-10, -26); c.lineTo(10, -26); c.lineTo(10, 2); c.quadraticCurveTo(28, 4, 26, 16); c.quadraticCurveTo(24, 24, 8, 23); c.quadraticCurveTo(-12, 22, -10, 4); c.closePath(); }, "#fff4e0", INK, 4); b.fillStyle = col; b.fillRect(-8, -18, 16, 6); b.fillRect(-8, -7, 16, 6); punkt(b, 18, 15, 5); },
  b => { klotz(b, -16, -16, 32, 32, "#3fb868", null, INK); b.fillStyle = "#fff4d8"; stern(b, 9, 0, 2); },
  b => { b.fillStyle = b.strokeStyle = INK; b.lineWidth = 9; stern(b, 20); b.stroke(); b.fillStyle = "#ffd95e"; stern(b, 20); },
];
function trompete(c, [x0, y0]) {
  const { goalT: g, goalI: i } = S, d = i ? 1 : -1;
  for (const [a, v, r, del, art, q] of FLUG) {
    const u = g - del; if (u < 0 || u > 2) continue; const x = x0 + (a * 310 + d * 40) * v * u, y = y0 - 26 - 640 * v * u + 460 * u * u; if (y > G) continue;
    c.save(); c.translate(x, y); c.rotate(r + u * 3 * a); const w = q * clamp(u * 5, 0.3, 1); c.scale(w, w); c.globalAlpha = clamp((2 - u) * 3, 0, 1); male(c, "ding" + art + i, [-38, -34, 34, 34], b => DING[art](b, TCOL[i])); c.restore();
  }
}

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R0) {
    b.save(); b.lineJoin = b.lineCap = "round"; const dx = mittig(b), feld = f => { b.save(); b.translate(-dx, 0); f(); b.restore(); }, R = { ...R0, x0: R0.x0 - dx, x1: R0.x1 - dx };
    flach = R.y0 > -300; wand(b, R);
    boden(b, R, { pitch: col => feld(() => pitch(b, R0, col, col, null)), fieldLines: col => feld(() => fieldLines(b, col, R0)), front: () => feld(() => front(b, R0, "", "#2a1040", "", true)) });
    b.fillStyle = "rgba(20,14,60,.4)"; b.beginPath(); b.ellipse(BX + 246, FT + 6, 220, 13, 0, 0, TAU); b.fill();
    male(b, "burg", [90, 40, 530, 340], burg); lampe(b); vorn(b, -dx, W - dx); b.restore();
  },
  mid(c, s) {
    c.lineJoin = c.lineCap = "round"; neueLage(s, mittig(c), !s.still);
    const g = S.goalT, a = g < JUBEL ? smooth(g / 0.5) * (1 - smooth((g - JUBEL + 0.8) / 0.8)) : 0;
    if (a > 0) { c.fillStyle = "#d9ffb8"; c.globalAlpha = a; for (const [x, y, r] of LEUCHT) stern(c, r * (1.1 + (S.calm ? 0 : 0.2 * Math.sin(g * 5 + x))), x, y, x); c.globalAlpha = 1; }
    lampenfarbe(c, a, S.goalI); rakete(c, g); kette(c); wollmaeuse(c);
    if (s.still && !s.st) return;   // niedrige Grafik: Was sich mit der Bildgröße verschiebt, zeichnet lite
    lichter(c, a, S.goalI); aufbau(c);
  },
  lite(c, s) { c.lineJoin = c.lineCap = "round"; neueLage(s, mittig(c), false); lichter(c, 0, 0); aufbau(c); },
  obs(c, o, q, t, el) {
    const karte = !el && !t;   // Vorschau des Layouts im Menü: ohne Schlummi
    const dx = mittig(c); if (karte) S = { ...S, t: 0, goalT: 9, calm: true, wach: 1, ball: { x: M, y: 100 } };
    if (o.t === "plat") { malKlotz(c, o, q.x - dx); return true; }
    if (o.t === "kinderzimmer-zug") { if (karte) malGleis(c, o); malWagen(c, o, d => karte || d <= 0.5); ansage(c, o); } else if (o.t === "kinderzimmer-rinne") { malRinne(c, o); if (!karte && AUF.hier <= 0.02) for (const e of [-1, 1]) pfote(c, e); } else return false;
    if (!karte && AUF.hier > 0.02 && o.t === (S.rinne || S.zug).t) szene(c);
    return true;
  },
  air(c, s) { // Staub im Lampenlicht
    if (s.calm) return; mittig(c); const { t } = s;
    c.fillStyle = "rgba(255,226,160,.6)"; c.beginPath(); for (let i = 0; i < 12; i++) { const y = 60 + ((i * 0.377 + t * 0.016) % 1) * 300, x = LX + Math.sin(i * 2.4) * (60 + (y - 20) * 0.6) + Math.sin(t * 0.6 + i) * 14, r = 1.6 + (i % 3) * 0.7; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill();
  },
});
