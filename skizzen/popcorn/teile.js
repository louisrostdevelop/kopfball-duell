// Gemeinsame Teile der Popcorn-Skizzen: Flocken, Riesenflocke, Wurf, Gegner-Reaktion
import { INK, TAU, blit, ell, eo, back, inside, layer, rng, shape, star, strich, aus, at, clamp, poly, mix } from "/skizzen/h.js";
const kreise = l => q => { for (const [x, y, r] of l) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } };
/** Flocke aus Bollen [x, y, r]: eine Kontur außen, jeder Bollen mit warmer Schattensichel */
export function flocke(q, l, lw = 5, flecken = []) {
  q.beginPath(); kreise(l)(q); strich(q, lw * 2, INK);
  for (const [x, y, r] of l) inside(q, ell(x, y, r), () => {
    q.fillStyle = "#f0bd5e"; q.fillRect(x - r, y - r, 2 * r, 2 * r);
    q.fillStyle = "#ffe9b4"; q.beginPath(); q.arc(x - r * 0.1, y - r * 0.13, r * 0.95, 0, TAU); q.fill();
    q.fillStyle = "#fffaf0"; q.beginPath(); q.arc(x - r * 0.17, y - r * 0.22, r * 0.78, 0, TAU); q.fill();
  });
  // Ballflecken: daran erkennt man, dass die Flocke der Ball war
  inside(q, kreise(l), () => { for (const [x, y, r, w] of flecken) shape(q, poly(Array.from({ length: 5 }, (_, k) => [x + Math.cos(w + k * TAU / 5) * r, y + Math.sin(w + k * TAU / 5) * r])), "#28304d", INK, 4); });
}
const KL = [[[-9, 5, 12], [10, 6, 11], [-6, -9, 11], [8, -8, 12], [0, 0, 9]], [[-12, 0, 11], [11, 3, 12], [0, -11, 13], [-1, 9, 11]], [[-7, -8, 13], [10, -5, 10], [4, 9, 12], [-11, 7, 9], [2, 0, 8]]];
/** kleine Flocke, etwa 46 breit */
export const klein = n => layer("pc-klein" + n % 3, -30, -30, 30, 30, q => { flocke(q, KL[n % 3], 3.5); shape(q, ell(n % 3 * 3 - 2, 3, 4, 2.6, 0.5), "#c97f22", null); }, 1.3);
/** Riesenflocke, Halbmesser etwa 150 um 0,0 */
export const riese = () => layer("pc-riese", -178, -168, 178, 160, q => flocke(q, [[-72, 82, 52], [70, 84, 54], [0, 98, 50], [-112, 20, 50], [114, 24, 48], [-92, -56, 52], [96, -50, 54], [-34, -98, 50], [40, -100, 48], [0, 0, 92], [-46, 42, 56], [50, 44, 54]], 6, [[-126, -66, 28, 0.3], [2, -132, 27, -1.57], [136, -44, 27, 0.8], [-122, 58, 26, 1], [116, 76, 27, 0.2], [0, 122, 27, 1.57]]));
/** Comic-Knall hinter der Pointe, k = Zeit seit dem Knall */
export const knall = (c, x, y, r, k) => { if (k < 0 || k > 0.24) return; const g = eo(k / 0.1), w = 1 - clamp((k - 0.12) / 0.12, 0, 1); shape(c, star(x, y, r * 0.72 * g * w, r * 1.12 * g * w, 13), "#ffd23f", INK, 6); shape(c, star(x, y, r * 0.5 * g * w, r * 0.8 * g * w, 13, 0), "#fff", null); };
/** Flocken fliegen in alle Richtungen, hüpfen einmal und bleiben liegen; Wurfbahn nur aus der Zeit */
export function wurf(c, s, a, x, y, t0, n, vx0, vx1, hoch, saat = 7) {
  const r = rng(saat), al = aus(s, 0.18), m = a.n(n), boden = -14;
  for (let i = 0; i < m; i++) {
    const u = r(-1, 1), vx = Math.sign(u) * mix(330, u < 0 ? -vx0 : vx1, Math.abs(u)), vy = -Math.sqrt(2 * 2600 * r(hoch * 0.2, hoch)), e = s.t - t0 - r(0, 0.1), g = r(0.75, 1.35), dr = r(-9, 9); if (e <= 0) continue;
    const T = (-vy + Math.sqrt(vy * vy + 5200 * (boden - y))) / 2600, T2 = T + 0.24, h = e < T ? y + vy * e + 1300 * e * e : e < T2 ? boden - 150 * ((e - T) / 0.24) * (1 - (e - T) / 0.24) : boden;
    at(c, x + vx * Math.min(e, T2), h, dr * Math.min(e, T2), g * al, () => blit(c, klein(i)));
  }
}
/** Gegner: Flocken plumpsen auf den Kopf; erst verdutzt, dann schmeckt es ihm */
export const krone = (p, r, k, e) => ({
  mood: k < 0.4 ? "sad" : "happy",
  front: ctx => { ctx.save(); ctx.globalAlpha = e; [[-0.55, -0.98, 0], [0.55, -0.98, 0.05], [0, -1.12, 0.1], [-0.27, -1.55, 0.16], [0.3, -1.56, 0.2], [0.02, -2, 0.27]].forEach(([x, y, d], i) => { const q = clamp((k - d) / 0.13, 0, 1); if (!q) return; at(ctx, p.x + x * r, p.y + y * r - (1 - q * q) * 90, i * 1.3, r / 44, () => blit(ctx, klein(i))); }); ctx.restore(); },
});
export const schatten = (c, x, b, al = 0.25) => { c.fillStyle = `rgba(0,0,20,${al})`; c.beginPath(); c.ellipse(x, 2, Math.max(0, b), 11, 0, 0, TAU); c.fill(); };
export { back };
