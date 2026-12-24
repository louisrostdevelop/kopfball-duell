// Stimmungen im Skatepark. herbst: Herbstwind, zwei Igel lassen Drachen steigen. lichterketten: Blaue Stunde, alle Lichter gehen an.
import { blit, box, ell, FT, glow, INK, JUBEL, layer, poly, rng, shape, TAU, TEAM_RGB, TEAMFARBE, wetterAugen, wetterGlanz, wetterHell, wetterHopser, wetterImBild, wetterJubel, wetterLauf, wetterMond, wetterOrt, wetterSchatten, wetterSchein, wetterSterne, wetterVerlauf, wetterWehen } from "../../zeichnen.js";

// ---------- Herbstwind ----------
const blatt = f => b => { shape(b, z => { z.moveTo(-12, 6); z.quadraticCurveTo(-9, -11, 12, -8); z.quadraticCurveTo(9, 10, -12, 6); z.closePath(); }, f, "#6a2c1c", 2.4); b.strokeStyle = "rgba(90,30,20,.6)"; b.lineWidth = 1.8; b.beginPath(); b.moveTo(-14, 8); b.lineTo(7, -5); b.stroke(); };
const LAUB = [["laub0", blatt("#f08a24")], ["laub1", blatt("#d9412f")], ["laub2", blatt("#ffc53d")], ["laub3", blatt("#a8562a")]];
/** Drachen an der Schnur seines Igels (x, y ab Feldmitte: Ort des Drachens, zu: Pfote); beim Tor macht er einen Looping */
function drachen(c, s, t, x, y, q, [f1, f2], ph, [zx, zy]) {
  const g = s.calm || s.goalT > 2.4 ? 0 : s.goalT / 2.4 * TAU, X = wetterOrt(x) + Math.sin(t * 0.7 + ph) * 26 + Math.sin(g) * 70, Y = wetterImBild(s, y, 74 * q) + Math.cos(t * 0.9 + ph) * 12 + (1 - Math.cos(g)) * 30;
  const d = X < zx ? 1 : -1, zug = [X + d * 30, zy - (zy - Y) * 0.36];
  c.strokeStyle = "rgba(74,52,60,.75)"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(X, Y + 6 * q); c.quadraticCurveTo(...zug, zx, zy); c.stroke();
  for (let k = 1; k < 7; k++) { const u = k * 21 * q, sx = X - d * u * 0.75 + Math.sin(t * 2.4 - k * 0.8 + ph) * 9, sy = Y + 50 * q + u * 0.55; shape(c, poly([[sx - 8 * q, sy - 5 * q], [sx + 8 * q, sy + 5 * q], [sx + 8 * q, sy - 5 * q], [sx - 8 * q, sy + 5 * q]]), k % 2 ? f1 : f2, INK, 2.4); }
  c.save(); c.translate(X, Y); c.rotate(d * 0.28 + Math.sin(t * 1.1 + ph) * 0.1 - g * d); c.scale(q, q); blit(c, layer("wetter-drachen" + f1, -46, -62, 46, 62, b => {
    const p = [[0, -56], [38, -12], [0, 56], [-38, -12]]; shape(b, poly(p), f1, null); b.fillStyle = f2; b.beginPath(); poly([p[0], p[1], [0, -12]])(b); poly([p[2], p[3], [0, -12]])(b); b.fill(); shape(b, poly(p), null, INK, 5); b.lineWidth = 3; b.beginPath(); b.moveTo(0, -56); b.lineTo(0, 56); b.moveTo(-38, -12); b.lineTo(38, -12); b.stroke();
    for (const e of [-11, 11]) { shape(b, ell(e, -22, 5), "#fff", INK, 2.5); b.fillStyle = INK; b.beginPath(); b.arc(e, -21, 2.2, 0, TAU); b.fill(); } b.lineWidth = 3; b.beginPath(); b.arc(0, -9, 11, 0.3, Math.PI - 0.3); b.stroke();
  })); c.restore();
}
/** Aufrechter Igel im Laubhaufen, hält die Schnur; beim Tor seiner Seite wirft er Blätter hoch. Pfote bei (dir·34, −78) */
function igel(c, s, x, q, dir, i) {
  const mein = s.goalI === i, y = FT + 20, hop = mein ? wetterHopser(s, 0, 22) : 0, L = "#3a1f1c"; wetterSchatten(c, x, y, 84 * q, 0.28);
  c.save(); c.translate(x, y - hop); c.scale(q * dir, q); blit(c, layer("wetter-igel", -62, -116, 62, 4, b => {
    const r = rng(3); shape(b, z => { z.moveTo(-44, 0); for (let k = 0; k <= 11; k++) { const a = Math.PI * 0.94 + k / 11 * 3.5; z.lineTo(-4 + Math.cos(a) * 55, -52 + Math.sin(a) * 58); z.lineTo(-4 + Math.cos(a + 0.15) * 42, -52 + Math.sin(a + 0.15) * 45); } z.lineTo(34, 0); z.closePath(); }, "#8a5238", L, 4.5);
    b.strokeStyle = "#c98d5e"; b.lineWidth = 3.4; b.beginPath(); for (let k = 0; k < 12; k++) { const X = r(-42, -20), Y = r(-88, -20); b.moveTo(X, Y); b.lineTo(X - 6, Y - 6); } b.stroke();
    shape(b, ell(10, -26, 28, 29), "#ffe9c6", L, 4); shape(b, ell(8, -66, 31, 27), "#ffe9c6", L, 4); for (const e of [-14, 27]) shape(b, ell(e, -91, 8), "#e0a878", L, 3.5);
    b.fillStyle = "rgba(255,130,110,.6)"; for (const e of [-10, 30]) { b.beginPath(); b.arc(e, -56, 5.5, 0, TAU); b.fill(); } b.strokeStyle = L; b.lineWidth = 3; b.beginPath(); b.arc(13, -55, 8, 0.3, Math.PI - 0.3); b.stroke(); shape(b, ell(13, -62, 6, 5), L, null);
    shape(b, box(-14, -44, 46, 10, 5), "#e8473f", L, 3.5); for (const [w, f] of [[12, L], [6, "#ffe9c6"]]) { b.lineWidth = w; b.strokeStyle = f; b.beginPath(); b.moveTo(24, -34); b.lineTo(36, -76); b.stroke(); }
  })); c.restore(); wetterAugen(c, x + dir * 12 * q, y - 73 * q - hop, 11 * q, 7.4 * q, s.ball, L);
  c.save(); c.translate(x, y); c.scale(q, q); blit(c, layer("wetter-laub", -100, -50, 100, 16, b => { const r = rng(12); for (let k = 0; k < 54; k++) { const a = r(-1, 1); b.save(); b.translate(a * 80, 4 - r(0, 1) * 24 * (1 - a * a)); b.rotate(r(0, TAU)); b.scale(0.85, 0.85); LAUB[k % 4][1](b); b.restore(); } })); c.restore();
  if (mein && s.goalT < JUBEL && !s.calm) for (let k = 0; k < 12; k++) { const u = Math.max(0, s.goalT - k * 0.05), h = u * (170 + (k * 7) % 5 * 45) - u * u * 105; if (h < -20 || u > 2.6) continue; c.save(); c.translate(x + (k - 5.5) * 13 * (0.5 + u), y - 14 - h); c.rotate(k + u * 3); blit(c, layer("wetter-" + LAUB[k % 4][0], -16, -16, 16, 16, LAUB[k % 4][1])); c.restore(); }
}
// ---------- Lichterketten ----------
const GIRLANDEN = [[-960, -40, -330, 34, 74, 9], [-330, 34, 330, 34, 60, 9], [330, 34, 960, -40, 74, 9], [-960, 70, -500, 104, 40, 7], [500, 104, 960, 70, 40, 7]];
const BIRNEN = ["255,214,120", "255,140,170", "120,225,255", "170,255,170"];
function girlanden(c, s, t) {
  const g = wetterJubel(s); GIRLANDEN.forEach(([xa, ya, xb, yb, h, n], j) => {
    const a = wetterOrt(xa), b = wetterOrt(xb); c.strokeStyle = "#141a3c"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(a, ya); c.quadraticCurveTo((a + b) / 2, (ya + yb) / 2 + h * 2, b, yb); c.stroke();
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n, v = 1 - u, x = v * v * a + 2 * v * u * (a + b) / 2 + u * u * b, y = v * v * ya + 2 * v * u * ((ya + yb) / 2 + h * 2) + u * u * yb, rgb = g > 0.2 ? TEAM_RGB[s.goalI] : BIRNEN[(k + j) % 4], an = s.calm ? 0.9 : g > 0.2 ? 0.6 + 0.4 * Math.sin(s.goalT * 7 - k * 0.9) : 0.82 + 0.18 * Math.sin(t * 1.3 + k * 2 + j);
      wetterHell(c, () => wetterSchein(c, x, y + 9, 46, rgb, an)); blit(c, layer("wetter-birne" + rgb, -9, -4, 9, 20, z => { shape(z, box(-3.5, -2, 7, 7, 2), "#141a3c", null); shape(z, ell(0, 10, 6, 7.5), `rgb(${rgb})`, "#141a3c", 2.6); z.fillStyle = "rgba(255,255,255,.85)"; z.beginPath(); z.arc(-1.5, 8, 2, 0, TAU); z.fill(); }), x, y);
    }
  });
}
/** Maste an den Enden der Ketten */
const masten = c => { for (const [x, y] of [[-330, 34], [330, 34]]) blit(c, layer("wetter-mast" + x, wetterOrt(x) - 24, y - 20, wetterOrt(x) + 24, FT + 24, b => { wetterSchatten(b, wetterOrt(x), FT + 14, 22); shape(b, box(wetterOrt(x) - 5, y - 8, 10, FT + 14 - y + 8, 4), "#56609c", "#141a3c", 4); shape(b, ell(wetterOrt(x), y - 10, 8), "#ffd36a", "#141a3c", 3.5); shape(b, box(wetterOrt(x) - 15, FT + 4, 30, 11, 4), "#39407a", "#141a3c", 4); })); };

/** Kind mit Kappe und Wunderkerze; beim Tor seines Teams springt es und reißt beide Arme hoch */
function kind(c, s, t, i, x) {
  const X = wetterOrt(x), auf = i === s.goalI && s.goalT < JUBEL, y = FT + 18 - (auf ? wetterHopser(s, 0, 24) : 0), d = i ? -1 : 1, L = "#141a3c", haut = i ? "#a86f4a" : "#f3d2b3", K = [d * 34, -92];
  wetterSchatten(c, X, FT + 19, 30);
  blit(c, layer(`wetter-kind${i}${auf ? 1 : 0}`, -46, -112, 46, 6, b => {
    b.lineCap = b.lineJoin = "round"; const zug = (w, f, p) => { b.lineWidth = w; b.strokeStyle = f; b.beginPath(); p.forEach(([u, v], k) => (k ? b.lineTo(u, v) : b.moveTo(u, v))); b.stroke(); };
    for (const e of [-1, 1]) { zug(15, L, [[e * 8, -24], [e * 9, -6]]); zug(8, "#3f4c8c", [[e * 8, -24], [e * 9, -7]]); shape(b, box(e * 9 - 8 + (e > 0 ? 0 : -3), -8, 19, 10, 5), "#fff", L, 3.5); }
    const arm = p => { zug(15, L, p); zug(8, TEAMFARBE[i], p); shape(b, ell(...p[2], 5.5), haut, L, 3); }; arm([[d * 14, -50], [d * 26, -62], [d * 32, -80]]); arm(auf ? [[-d * 14, -50], [-d * 27, -62], [-d * 32, -84]] : [[-d * 14, -50], [-d * 24, -40], [-d * 20, -28]]);
    shape(b, box(-19, -58, 38, 40, 13), TEAMFARBE[i], L, 4); b.fillStyle = "rgba(255,255,255,.75)"; b.fillRect(-17, -42, 34, 6); shape(b, ell(0, -75, 20), haut, L, 4);
    shape(b, z => { z.arc(0, -79, 20.5, Math.PI, TAU); z.closePath(); }, "#ffd23f", L, 4); shape(b, box(d > 0 ? 2 : -33, -88, 31, 7, 3.5), "#ffd23f", L, 3.5); b.strokeStyle = L; b.lineWidth = 3; b.beginPath(); b.arc(d * 3, -66, auf ? 6 : 5, 0.2, Math.PI - 0.2); b.stroke();
  }), X, y); wetterAugen(c, X + d * 2, y - 73, 7, 4.8, s.ball, L);
  // Wunderkerze
  const kx = X + K[0], ky = y + K[1], rgb = auf ? TEAM_RGB[i] : "255,226,140"; wetterHell(c, () => wetterSchein(c, kx, ky, 70, rgb, 0.85)); c.strokeStyle = "#fff3c8"; c.lineWidth = 2.6; c.beginPath(); for (let k = 0; k < 9; k++) { const a = k * 0.7 + t * 1.6, r = 11 + 6 * Math.sin(t * 5 + k * 2.4); c.moveTo(kx + Math.cos(a) * 4, ky + Math.sin(a) * 4); c.lineTo(kx + Math.cos(a) * r, ky + Math.sin(a) * r); } c.moveTo(X + d * 32, y - 80); c.lineTo(kx, ky); c.stroke();
}

export default {
  herbst: {
    karte: { ton: ["#fffaf0", "#ffeac4", "#ffeed4"] },
    ton: [["soft-light", [[0, "rgba(255,170,70,.25)"], [FT, "rgba(255,150,60,.5)"], [FT + 1, "rgba(255,190,110,.35)"]]]],
    boden(b, R) { wetterGlanz(b, R, [[-420, 240, "255,210,140", 0.22]]); const r = rng(44); for (let i = 0; i < 26; i++) { const x = r(R.x0, R.x1), y = FT + 14 + r() ** 2 * 60 + (i % 5 ? 0 : r(60, 300)); b.save(); b.globalAlpha = i % 5 ? 0.9 : 0.55; b.translate(x, y); b.scale(1, 0.5); b.rotate(r(0, TAU)); LAUB[i % 4][1](b); b.restore(); } },
    mal(c, s, t) {
      const paar = [[-412, 1, -1], [418, 0.86, 1]];   // Igel: Ort, Größe, Blick
      paar.forEach(([x, q, d], i) => drachen(c, s, t, [-590, 610][i], [-60, -96][i], q, [["#ff5a4a", "#ffd23f"], ["#38b8e0", "#fff3dc"]][i], i * 2, [wetterOrt(x) + d * 37 * q, FT + 20 - 78 * q - (s.goalI === i ? wetterHopser(s, 0, 22) : 0)]));
      paar.forEach(([x, q, d], i) => igel(c, s, wetterOrt(x), q, d, i)); wetterWehen(c, s, t, { bilder: LAUB, n: 34, wind: 105, tempo: 46 });
    },
  },
  lichterketten: {
    karte: { ton: ["#4c5fb4", "#7a78c0", "#7c84c4"], feld: ["255,226,190", 0.62], lampen: R => [[620, wetterImBild(R, -150, 44), 210, "255,255,255", 1], [0, 210, 900, "255,190,150", 0.32, 0.25], [-330, 90, 240, "255,214,150", 0.35], [330, 90, 240, "255,214,150", 0.35]] },
    himmel(b, R) { wetterVerlauf(b, R, FT, [[0, "#6a7ad8"], [0.5, "#9aa0f0"], [0.78, "#e8b0e4"], [1, "#ffd0b8"]]); wetterHell(b, () => wetterSterne(b, R, 40, 90, 8)); const x = wetterOrt(620), y = wetterImBild(R, -150, 44); glow(b, x, y, 160, "255,236,190", 0.7); wetterMond(b, x, y, 44); },
    boden: (b, R) => wetterGlanz(b, R, [[-600, 130, "255,190,120", 0.24], [-230, 110, "255,150,180", 0.18], [230, 110, "120,210,255", 0.2], [600, 130, "255,200,120", 0.24]]),
    mal(c, s, t) {
      masten(c); girlanden(c, s, t);
      kind(c, s, t, 0, -462); kind(c, s, t, 1, 462);
      wetterHell(c, () => { for (let i = 0; i < 8; i++) wetterSchein(c, wetterOrt(-700 + i * 200) + Math.sin(t * 0.5 + i) * 20, 150 + wetterLauf(i * 0.37) * 90 + Math.sin(t * 0.7 + i * 2) * 14, 9, "255,236,150", 0.5 + 0.4 * Math.sin(t * 1.4 + i)); });
    },
  },
};
