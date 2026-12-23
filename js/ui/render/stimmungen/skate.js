// Stimmungen im Skatepark. herbst: Herbstwind, bunte Blätter und Drachen am Himmel. lichterketten: Blaue Stunde, alle Lichter gehen an.
import { INK, TAU } from "../paint.js";
import { blit, box, ell, glow, layer, poly, rng, shape } from "../layers.js";
import { FT, JUBEL, TEAM, TEAM_RGB, augen, glanz, hell, hopser, jubel, lauf, mond, ort, schatten, schein, sterne, wehen } from "./teile.js";

// ---------- Herbstwind ----------
const blatt = f => b => { shape(b, z => { z.moveTo(-12, 6); z.quadraticCurveTo(-9, -11, 12, -8); z.quadraticCurveTo(9, 10, -12, 6); z.closePath(); }, f, "#6a2c1c", 2.4); b.strokeStyle = "rgba(90,30,20,.6)"; b.lineWidth = 1.8; b.beginPath(); b.moveTo(-14, 8); b.lineTo(7, -5); b.stroke(); };
const LAUB = [["laub0", blatt("#f08a24")], ["laub1", blatt("#d9412f")], ["laub2", blatt("#ffc53d")], ["laub3", blatt("#a8562a")]];
/** Drachen an langer Schnur; beim Tor macht er einen Looping */
function drachen(c, s, t, x, y, q, [f1, f2], ph) {
  const g = s.calm || s.goalT > 2.4 ? 0 : s.goalT / 2.4 * TAU, X = ort(x) + Math.sin(t * 0.7 + ph) * 30 + Math.sin(g) * 70, Y = Math.max(y, s.y0 + 150) + Math.cos(t * 0.9 + ph) * 14 - (1 - Math.cos(g)) * 40, zx = ort(x < 0 ? -930 : 930);
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X, Y + 6 * q); c.quadraticCurveTo((X + zx) / 2, Y + 190, zx, FT + 10); c.stroke();
  const d = x < 0 ? 1 : -1; for (let k = 1; k < 7; k++) { const u = k * 21 * q, sx = X + d * u * 0.55 + Math.sin(t * 2.4 - k * 0.8 + ph) * 9, sy = Y + 50 * q + u * 0.8; shape(c, poly([[sx - 8 * q, sy - 5 * q], [sx + 8 * q, sy + 5 * q], [sx + 8 * q, sy - 5 * q], [sx - 8 * q, sy + 5 * q]]), k % 2 ? f1 : f2, INK, 2.4); }
  c.save(); c.translate(X, Y); c.rotate(-d * 0.28 + Math.sin(t * 1.1 + ph) * 0.1 + g * d); c.scale(q, q); blit(c, layer("stimm-drachen" + f1, -46, -62, 46, 62, b => {
    const p = [[0, -56], [38, -12], [0, 56], [-38, -12]]; shape(b, poly(p), f1, null); b.fillStyle = f2; b.beginPath(); poly([p[0], p[1], [0, -12]])(b); poly([p[2], p[3], [0, -12]])(b); b.fill(); shape(b, poly(p), null, INK, 5); b.lineWidth = 3; b.beginPath(); b.moveTo(0, -56); b.lineTo(0, 56); b.moveTo(-38, -12); b.lineTo(38, -12); b.stroke();
    for (const e of [-11, 11]) { shape(b, ell(e, -22, 5), "#fff", INK, 2.5); b.fillStyle = INK; b.beginPath(); b.arc(e, -21, 2.2, 0, TAU); b.fill(); } b.lineWidth = 3; b.beginPath(); b.arc(0, -9, 11, 0.3, Math.PI - 0.3); b.stroke();
  })); c.restore();
}
/** Igel im Laubhaufen; beim Tor wirft er Blätter hoch */
function igel(c, s) {
  const x = ort(-560), y = FT + 20, hop = hopser(s, 0, 20); schatten(c, x, y, 74, 0.25);
  c.save(); c.translate(x, y - hop * 0.8); blit(c, layer("stimm-igel", -44, -64, 48, 4, b => { const r = rng(3); shape(b, z => { z.moveTo(-36, -4); for (let k = 0; k <= 9; k++) { const a = Math.PI + k / 9 * 2.5; z.lineTo(Math.cos(a) * 38, -14 + Math.sin(a) * 44); z.lineTo(Math.cos(a + 0.14) * 28, -14 + Math.sin(a + 0.14) * 33); } z.lineTo(26, -4); z.closePath(); }, "#7a4a34", "#3a1f1c", 4); b.strokeStyle = "#a87452"; b.lineWidth = 3; b.beginPath(); for (let k = 0; k < 10; k++) { const X = r(-24, 8), Y = r(-40, -14); b.moveTo(X, Y); b.lineTo(X - 5, Y - 8); } b.stroke(); shape(b, z => { z.moveTo(8, -34); z.quadraticCurveTo(28, -34, 42, -14); z.quadraticCurveTo(34, -2, 10, -4); z.closePath(); }, "#f2cfa0", "#3a1f1c", 4); shape(b, ell(42, -14, 5), "#3a1f1c", null); })); c.restore(); augen(c, x + 21, y - 24 - hop * 0.8, 1, 4.6, s.ball, "#3a1f1c");
  blit(c, layer("stimm-laub", x - 90, y - 50, x + 90, y + 14, b => { const r = rng(12); for (let k = 0; k < 46; k++) { const a = r(-1, 1); b.save(); b.translate(x + a * 72, y + 2 - r(0, 1) * 24 * (1 - a * a)); b.rotate(r(0, TAU)); b.scale(0.8, 0.8); LAUB[k % 4][1](b); b.restore(); } }));
  if (s.goalT < JUBEL && !s.calm) for (let i = 0; i < 12; i++) { const u = Math.max(0, s.goalT - i * 0.05), h = u * 230 - u * u * 105; if (h < -20 || u > 2.6) continue; c.save(); c.translate(x + (i - 5.5) * 13 * (0.5 + u), y - 14 - h); c.rotate(i + u * 3); blit(c, layer("stimm-" + LAUB[i % 4][0], -16, -16, 16, 16, LAUB[i % 4][1])); c.restore(); }
}
// ---------- Lichterketten ----------
const GIRLANDEN = [[-960, -40, -330, 34, 74, 9], [-330, 34, 330, 34, 60, 9], [330, 34, 960, -40, 74, 9], [-960, 70, -500, 104, 40, 7], [500, 104, 960, 70, 40, 7]];
const BIRNEN = ["255,214,120", "255,140,170", "120,225,255", "170,255,170"];
function girlanden(c, s, t) {
  const g = jubel(s); GIRLANDEN.forEach(([xa, ya, xb, yb, h, n], j) => {
    const a = ort(xa), b = ort(xb); c.strokeStyle = "#141a3c"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(a, ya); c.quadraticCurveTo((a + b) / 2, (ya + yb) / 2 + h * 2, b, yb); c.stroke();
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n, v = 1 - u, x = v * v * a + 2 * v * u * (a + b) / 2 + u * u * b, y = v * v * ya + 2 * v * u * ((ya + yb) / 2 + h * 2) + u * u * yb, rgb = g > 0.2 ? TEAM_RGB[s.goalI] : BIRNEN[(k + j) % 4], an = s.calm ? 0.9 : g > 0.2 ? 0.6 + 0.4 * Math.sin(s.goalT * 7 - k * 0.9) : 0.82 + 0.18 * Math.sin(t * 1.3 + k * 2 + j);
      hell(c, () => schein(c, x, y + 9, 46, rgb, an)); blit(c, layer("stimm-birne" + rgb, -9, -4, 9, 20, z => { shape(z, box(-3.5, -2, 7, 7, 2), "#141a3c", null); shape(z, ell(0, 10, 6, 7.5), `rgb(${rgb})`, "#141a3c", 2.6); z.fillStyle = "rgba(255,255,255,.85)"; z.beginPath(); z.arc(-1.5, 8, 2, 0, TAU); z.fill(); }), x, y);
    }
  });
}
/** Maste an den Enden der Ketten */
const masten = c => { for (const [x, y] of [[-330, 34], [330, 34]]) blit(c, layer("stimm-mast" + x, ort(x) - 24, y - 20, ort(x) + 24, FT + 24, b => { schatten(b, ort(x), FT + 14, 22); shape(b, box(ort(x) - 5, y - 8, 10, FT + 14 - y + 8, 4), "#56609c", "#141a3c", 4); shape(b, ell(ort(x), y - 10, 8), "#ffd36a", "#141a3c", 3.5); shape(b, box(ort(x) - 15, FT + 4, 30, 11, 4), "#39407a", "#141a3c", 4); })); };

export const skate = {
  herbst: {
    karte: { ton: ["#fffaf0", "#ffeac4", "#ffeed4"] },
    ton: [["soft-light", [[0, "rgba(255,170,70,.25)"], [FT, "rgba(255,150,60,.5)"], [FT + 1, "rgba(255,190,110,.35)"]]]],
    boden(b, R) { glanz(b, R, [[-420, 240, "255,210,140", 0.22]]); const r = rng(44); for (let i = 0; i < 26; i++) { const x = r(R.x0, R.x1), y = FT + 14 + r() ** 2 * 60 + (i % 5 ? 0 : r(60, 300)); b.save(); b.globalAlpha = i % 5 ? 0.9 : 0.55; b.translate(x, y); b.scale(1, 0.5); b.rotate(r(0, TAU)); LAUB[i % 4][1](b); b.restore(); } },
    mal(c, s, t) {
      drachen(c, s, t, -430, -40, 1, ["#ff5a4a", "#ffd23f"], 0); drachen(c, s, t, 520, -76, 0.8, ["#38b8e0", "#fff3dc"], 2);
      wehen(c, s, t, { bilder: LAUB, n: 34, wind: 105, tempo: 46 }); igel(c, s);
    },
  },
  lichterketten: {
    karte: { ton: ["#4c5fb4", "#7a78c0", "#7c84c4"], feld: ["255,226,190", 0.62], lampen: [[0, 210, 900, "255,190,150", 0.32, 0.25], [-330, 90, 240, "255,214,150", 0.35], [330, 90, 240, "255,214,150", 0.35]] },
    boden: (b, R) => glanz(b, R, [[-600, 130, "255,190,120", 0.24], [-230, 110, "255,150,180", 0.18], [230, 110, "120,210,255", 0.2], [600, 130, "255,200,120", 0.24]]),
    mal(c, s, t) {
      blit(c, layer("stimm-nacht", s.x0, s.y0, s.x1, 60, b => { b.globalCompositeOperation = "lighter"; sterne(b, { x0: s.x0, x1: s.x1, y0: s.y0 }, -20, 60, 8); b.globalCompositeOperation = "source-over"; const y = Math.max(-150, s.y0 + 130); glow(b, ort(620), y, 160, "255,236,190", 0.6); mond(b, ort(620), y, 44); }));
      masten(c); girlanden(c, s, t);
      // Zwei Zuschauer mit Kappe auf der Mauerkante
      for (const [i, x] of [[0, -470], [1, 470]]) { const y = FT + 16 - (i === s.goalI ? hopser(s, 0, 20) : 0), L = "#141a3c"; schatten(c, ort(x), FT + 17, 24); shape(c, box(ort(x) - 15, y - 40, 30, 38, 11), TEAM[i], L, 4); shape(c, ell(ort(x), y - 54, 17), i ? "#a86f4a" : "#f3d2b3", L, 4); augen(c, ort(x), y - 53, 6.5, 4.4, s.ball, L); shape(c, z => { z.arc(ort(x), y - 58, 17.5, Math.PI, TAU); z.closePath(); }, "#ffd23f", L, 4); shape(c, box(ort(x) + (i ? -30 : 2), y - 61, 28, 6, 3), "#ffd23f", L, 3.5); }
      hell(c, () => { for (let i = 0; i < 8; i++) schein(c, ort(-700 + i * 200) + Math.sin(t * 0.5 + i) * 20, 150 + lauf(i * 0.37) * 90 + Math.sin(t * 0.7 + i * 2) * 14, 9, "255,236,150", 0.5 + 0.4 * Math.sin(t * 1.4 + i)); });
    },
  },
};
