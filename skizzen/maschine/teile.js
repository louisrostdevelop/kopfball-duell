// Gemeinsame Maschinenteile der drei Skizzen: Zahnrad, Förderband, Hammer, Popcorn
import { COL, INK, TAU, L, at, blit, box, ell, inside, layer, poly, rohr, shape, strich, star } from "../kit.js";

export const MESSING = "#ffc233", STAHL = "#c9d4ea", DUNKEL = "#232c50", CREME = "#fff4dc", ROT = "#ee3b45";
export function zahnrad(c, x, y, r, rot, col = MESSING, dk = "#d88a1c") {
  at(c, x, y, rot, 1, () => blit(c, layer("mas-rad" + r + col, -r - 16, -r - 16, r + 16, r + 16, q => {
    const n = Math.max(8, Math.round(r / 6)), z = u => { for (let k = 0; k < n; k++) for (const [o, d] of [[-0.3, 0], [-0.18, 12], [0.18, 12], [0.3, 0]]) { const w = (k + o) / n * TAU; u.lineTo(Math.cos(w) * (r - 4 + d), Math.sin(w) * (r - 4 + d)); } u.closePath(); };
    shape(q, z, col, INK, L); shape(q, ell(0, 0, r * 0.76), dk, null);
    q.beginPath(); for (let k = 0; k < 5; k++) { const w = k / 5 * TAU; q.moveTo(0, 0); q.lineTo(Math.cos(w) * r * 0.76, Math.sin(w) * r * 0.76); } strich(q, r * 0.2, col);
    shape(q, ell(0, 0, r * 0.3), "#fff1b8", INK, 4); shape(q, ell(0, 0, r * 0.1), INK, null);
    q.beginPath(); q.arc(0, 0, r * 0.86, 3.4, 4.8); strich(q, r * 0.08, "#fff1b8");
  })));
}
/** Förderband von (x0,y0) nach (x1,y1), lauf = Weg der Streifen */
export function band(c, x0, y0, x1, y1, lauf, col = ROT) {
  const l = Math.hypot(x1 - x0, y1 - y0);
  at(c, x0, y0, Math.atan2(y1 - y0, x1 - x0), 1, () => {
    shape(c, box(-20, 0, l + 40, 40, 20), "#3b466f", INK, L + 1);
    c.beginPath(); for (let u = ((lauf % 34) + 34) % 34; u < l; u += 34) { c.moveTo(u, 4); c.lineTo(u - 8, 14); } strich(c, 9, col);
    const n = Math.max(2, Math.round(l / 70)); for (let k = 0; k <= n; k++) shape(c, ell(l * k / n, 22, 10), STAHL, INK, 4);
  });
}
/** Holzhammer: Drehpunkt (x,y), rot 0 = senkrecht nach oben, len bis Kopfmitte */
export function hammer(c, x, y, rot, len, k = 1) {
  at(c, x, y, rot, 1, () => {
    rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -len); }, 17 * k, "#e2a35a");
    at(c, 0, -len, 0, k, () => blit(c, layer("mas-hammer", -80, -50, 80, 50, q => {
      const f = box(-64, -38, 128, 76, 12); shape(q, f, ROT, null); inside(q, f, () => { q.fillStyle = "#ff7d78"; q.fillRect(-70, -40, 140, 18); q.fillStyle = "#b81f35"; q.fillRect(-70, 20, 140, 20); }); shape(q, f, null, INK, L + 1);
      for (const s of [-1, 1]) shape(q, box(s * 66 - 11, -43, 22, 86, 8), MESSING, INK, L);
    })));
    shape(c, ell(0, 0, 17), MESSING, INK, L);
  });
}
/** Popcorn als Haufen von Kugeln; ku: [x, y, r] */
export function popcorn(q, ku, lw = L + 1) {
  q.fillStyle = INK; q.beginPath(); for (const [x, y, r] of ku) { q.moveTo(x + r + lw, y); q.arc(x, y, r + lw, 0, TAU); } q.fill();
  for (const [x, y, r] of ku) inside(q, ell(x, y, r), () => { q.fillStyle = "#ffc85a"; q.fillRect(x - r, y - r, 2 * r, 2 * r); q.fillStyle = "#fff0c4"; q.beginPath(); q.arc(x - r * 0.08, y - r * 0.16, r * 0.98, 0, TAU); q.fill(); q.fillStyle = "#fffdf4"; q.beginPath(); q.arc(x - r * 0.16, y - r * 0.3, r * 0.8, 0, TAU); q.fill(); });
}
export const flocke = (c, x, y, rot, sc) => at(c, x, y, rot, sc, () => blit(c, layer("mas-flocke", -34, -34, 34, 34, q => popcorn(q, [[-12, 6, 14], [12, 8, 13], [0, -10, 16]], 4))));
/** Knallstern hinter einem Schlag */
export const knall = (c, x, y, r, k) => { if (k <= 0 || k >= 1) return; const g = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * (k > 0.6 ? (1 - k) / 0.4 : 1); if (g < 0.05) return; shape(c, star(x, y, r * 0.55 * g, r * g, 9), COL.gold, INK, L); shape(c, star(x, y, r * 0.3 * g, r * 0.6 * g, 9, 0), "#fff", null); };
/** Strahlenkranz (steht oder dreht langsam) */
export function strahlen(c, x, y, r, w0, col = "#fff3a8", n = 10) { if (r < 5) return; c.save(); c.globalAlpha *= 0.55; c.fillStyle = col; c.beginPath(); for (let k = 0; k < n; k++) { const w = k / n * TAU + w0; c.moveTo(x, y); c.lineTo(x + Math.cos(w) * r, y + Math.sin(w) * r); c.lineTo(x + Math.cos(w + 0.3) * r, y + Math.sin(w + 0.3) * r); } c.fill(); c.restore(); }
export const niete = (q, pts, r = 6) => { for (const [x, y] of pts) shape(q, ell(x, y, r), MESSING, INK, 3); };
