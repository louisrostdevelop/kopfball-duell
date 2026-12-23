// Gemeinsames für die drei Oma-Skizzen: Kopf, Hand, Nadel, Schal, Bommelmütze
import { INK, L, TAU, at, blit, box, ell, inside, layer, poly, rohr, shade, shape, strich } from "/skizzen/h.js";
export const HAUT = "#f6c7a0", JACKE = "#8d5be0", JACKE2 = "#6b3fbd", ROCK = "#19b59b", HAAR = "#eef0fa", HAAR2 = "#c3c9e2", CREME = "#fff4dc";
/** Kopf, Mitte 0,0, etwa 60 hoch und breit, schaut nach rechts; art: eifer | froh | psst; zu: Auge zugekniffen */
export function kopf(c, art, o = {}) {
  const bx = o.blick ?? 0.3, by = o.tief ?? 0;
  blit(c, layer("oma-haar", -80, -110, 80, 80, q => {
    shape(q, ell(-20, -66, 31, 28), HAAR, INK, L); q.beginPath(); q.arc(-20, -66, 17, 0.4, 4.6); strich(q, 5, HAAR2); q.beginPath(); q.arc(-18, -64, 7, 2, 7); strich(q, 4, HAAR2);
    shape(q, box(-44, -52, 46, 12, 6), "#ff5b8c", INK, 4);
    shape(q, ell(-6, -4, 61, 56), HAAR, INK, L + 1);
    shape(q, ell(8, 10, 49, 46), HAUT, INK, 4);
    // Haare vorn: zwei weiche Wellen mit Scheitel
    shape(q, u => { u.moveTo(12, -46); u.bezierCurveTo(-24, -60, -62, -28, -52, 26); u.bezierCurveTo(-40, 24, -36, 4, -30, -10); u.bezierCurveTo(-10, -14, 6, -26, 12, -46); u.bezierCurveTo(20, -26, 38, -16, 54, -10); u.bezierCurveTo(52, -34, 34, -50, 12, -46); u.closePath(); }, HAAR, INK, 4);
    q.beginPath(); q.moveTo(-2, -42); q.bezierCurveTo(-24, -40, -40, -20, -42, 4); q.moveTo(24, -38); q.quadraticCurveTo(36, -32, 44, -22); strich(q, 4, HAAR2);
    shape(q, ell(-42, 22, 10, 12), HAUT, INK, 4); shape(q, ell(-43, 39, 6), "#ffe14d", INK, 3);
    q.globalAlpha = 0.55; shape(q, ell(-16, 30, 11, 8), "#ff7d8f", null); shape(q, ell(46, 30, 8, 8), "#ff7d8f", null); q.globalAlpha = 1;
  }));
  // Augen und Brille
  for (const [x, zu] of [[-6, false], [34, !!o.zu]]) {
    shape(c, ell(x, 6, 19, 19), "#fff", null);
    if (zu || art === "froh") { c.beginPath(); c.arc(x, 13, 10, Math.PI * 1.1, Math.PI * 1.9); strich(c, 6, INK); }
    else { shape(c, ell(x + bx * 14, 7 + by * 9, 8.5, 9.5), INK, null); shape(c, ell(x + bx * 14 + 3, 3 + by * 9, 3), "#fff", null); }
    c.beginPath(); c.arc(x, 6, 19, 0, TAU); strich(c, 9, INK); strich(c, 4.5, "#ff5b8c");
  }
  c.beginPath(); c.moveTo(-24, 4); c.lineTo(-38, 14); strich(c, 5, INK);
  const br = art === "eifer" ? 7 : -4; c.beginPath(); c.moveTo(-20, -20 - br * 0.6); c.lineTo(4, -21 + br); c.moveTo(24, -21 + br); c.lineTo(46, -20 - br * 0.6); strich(c, 6, "#a9afcc");
  shape(c, ell(17, 21, 8, 7), shade(HAUT, -0.12), INK, 3.5);
  if (art === "froh") { const m = q => { q.moveTo(-6, 32); q.quadraticCurveTo(16, 38, 36, 32); q.quadraticCurveTo(32, 54, 15, 54); q.quadraticCurveTo(-3, 53, -6, 32); q.closePath(); }; shape(c, m, "#8c1f3a", null); inside(c, m, () => { shape(c, box(-6, 30, 44, 10, 2), "#fff", null); shape(c, ell(16, 55, 13, 8), "#ff7d8f", null); }); shape(c, m, null, INK, 4); }
  else if (art === "psst") shape(c, ell(17, 40, 14, 10), "#8c1f3a", INK, 4);
  else { c.beginPath(); c.moveTo(0, 38); c.quadraticCurveTo(16, 42, 32, 35); strich(c, 5, INK); shape(c, q => { q.moveTo(18, 39); q.lineTo(33, 35); q.quadraticCurveTo(38, 51, 28, 52); q.quadraticCurveTo(19, 52, 18, 39); }, "#ff7d8f", INK, 4); }
}
export const hand = (c, x, y, r = 15) => shape(c, ell(x, y, r, r * 0.94), HAUT, INK, 4);
export const nadel = (c, x, y, rot, len = 120) => at(c, x, y, rot, 1, () => { rohr(c, q => { q.moveTo(-26, 0); q.lineTo(len, 0); }, 8, "#ffd257"); shape(c, ell(-28, 0, 10), "#ff5b8c", INK, 4); });
export const bommel = (c, x, y, r, col = "#fff") => { shape(c, q => { for (let i = 0; i < 20; i++) { const w = i / 20 * TAU, k = i % 2 ? r * 0.84 : r * 1.08; q[i ? "lineTo" : "moveTo"](x + Math.cos(w) * k, y + Math.sin(w) * k); } q.closePath(); }, col, INK, L); c.beginPath(); c.arc(x, y, r * 0.55, 3.4, 4.9); strich(c, 4, "rgba(0,0,30,.14)"); };
/** Maschen: V-Reihen auf eine Fläche */
export const maschen = (c, x0, y0, x1, y1, m = 16, col = "rgba(0,0,40,.2)", w = 3) => { c.beginPath(); for (let y = y0; y < y1; y += m * 0.8) for (let x = x0; x < x1; x += m) { c.moveTo(x, y); c.lineTo(x + m / 2, y + m * 0.5); c.lineTo(x + m, y); } strich(c, w, col); };
/** Schal: Band mit weißen Streifen quer; path ist ein offener Zug */
export const schal = (c, path, w, col, off = 0) => {
  c.save(); c.beginPath(); path(c); strich(c, w + 10, INK); strich(c, w, col); c.lineCap = "butt"; c.setLineDash([16, 44]); c.lineDashOffset = off; strich(c, w, "#fff");
  c.setLineDash([4, 11]); strich(c, w * 0.62, "rgba(0,0,40,.13)"); c.restore();
};
/** Bommelmütze: sitzt auf einem Kopf mit Radius r, Mitte 0,0 */
export const muetze = (c, r, col, sc = 1) => blit(c, layer("oma-muetze" + col + Math.round(r), -r * 1.5, -r * 2.5, r * 1.5, r * 0.2, q => {
  const m = u => { u.moveTo(-r * 1.02, -r * 0.42); u.bezierCurveTo(-r * 1.06, -r * 1.35, -r * 0.4, -r * 1.75, 0, -r * 1.75); u.bezierCurveTo(r * 0.4, -r * 1.75, r * 1.06, -r * 1.35, r * 1.02, -r * 0.42); u.closePath(); };
  bommel(q, 0, -r * 1.95, r * 0.4); shape(q, m, col, null); inside(q, m, () => { q.fillStyle = "#fff"; q.fillRect(-r * 1.2, -r * 1.18, r * 2.4, r * 0.24); maschen(q, -r * 1.1, -r * 1.8, r * 1.1, -r * 0.4, 15); }); shape(q, m, null, INK, L);
  shape(q, box(-r * 1.14, -r * 0.72, r * 2.28, r * 0.4, r * 0.18), "#fff", INK, L); q.beginPath(); for (let k = -4; k <= 4; k++) { q.moveTo(k * r * 0.24, -r * 0.64); q.lineTo(k * r * 0.24, -r * 0.4); } strich(q, 3.5, "rgba(0,0,40,.2)");
}));
/** Welt-x eines Spielers -> Feld-x */
import { GOAL_W, W } from "/skizzen/h.js";
export const feldX = (s, px) => (px - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
