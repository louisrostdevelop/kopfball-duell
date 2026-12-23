// Gemeinsame Teile der drei Skizzen: Wagen von der Seite, Ware, Kassenzettel, Schuhe, Hüpfer von der echten Spielfigur in die Szene
import { COL, GOAL_W, W, INK, TAU, at, blit, box, clamp, ell, inside, layer, poly, rohr, shade, shape, smooth, strich } from "/skizzen/h.js";

let S = null;
export const merke = s => { S = s; };
/** Die echte Figur ist unsichtbar, solange ihre Kopie in der Szene spielt (ab t0) */
export const fort = t0 => () => (S && S.t >= t0 && S.t < S.dur - 0.02 ? { dy: 5000, feet: true } : null);
export const gegenfarbe = s => (s.i ? COL.p1 : COL.p2);
/** Flug vom echten Platz (Spieler i) zum Ziel z {x,y,r} und am Ende zurück; t0 Start, d Dauer, zu Beginn der Heimweg */
export function hopp(s, i, t0, d, z, heim = 1.42) {
  const x0 = (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr, k = smooth((s.t - t0) / d) * (1 - smooth((s.t - heim) / 0.16)), b = Math.sin(k * Math.PI);
  return { x: x0 + (z.x - x0) * k, y: -66 / s.gr + (z.y + 66 / s.gr) * k - b * 70, r: 48 / s.gr + (z.r - 48 / s.gr) * k, k, da: k > 0.97, rot: b * 0.5 * Math.sign(z.x - x0) };
}
export const schuh = (c, x, y, rot, col, sc = 1) => at(c, x, y, rot, sc, () => {
  const p = q => { q.moveTo(-22, 0); q.lineTo(-22, -20); q.quadraticCurveTo(-10, -26, 2, -20); q.quadraticCurveTo(12, -12, 26, -10); q.quadraticCurveTo(34, -6, 32, 0); q.closePath(); };
  shape(c, p, col, INK, 5); shape(c, box(-24, -5, 58, 9, 4), "#fff", INK, 4); c.beginPath(); c.moveTo(-2, -18); c.lineTo(4, -12); c.moveTo(6, -15); c.lineTo(11, -9); strich(c, 3.5, "#fff");
});
/** Kassenzettel entlang von Punkten */
export function zettel(c, pts, w = 30) {
  const p = q => { q.moveTo(...pts[0]); for (let k = 1; k < pts.length - 1; k++) q.quadraticCurveTo(pts[k][0], pts[k][1], (pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2); q.lineTo(...pts.at(-1)); };
  c.save(); c.lineCap = "butt"; c.lineJoin = "round"; c.beginPath(); p(c); strich(c, w + 9, INK); strich(c, w, "#fff"); c.setLineDash([4, 9]); strich(c, w * 0.55, "#8b97b5"); c.setLineDash([5, 47]); strich(c, w * 0.6, "#ff5a4f"); c.restore();
}
// Ware: Mitte 0,0; h = Höhe beim Stapeln
export const WARE = {
  melone: { h: 60, m: q => { const r = ell(0, 0, 33, 31); shape(q, r, "#37b34a", null); inside(q, r, () => { q.beginPath(); for (const x of [-26, -9, 9, 26]) { q.moveTo(x * 0.5, -34); q.quadraticCurveTo(x * 1.7, 0, x * 0.5, 34); } strich(q, 7, "#1c7a34"); q.beginPath(); q.arc(-6, -4, 22, 3.4, 4.4); strich(q, 6, "rgba(255,255,255,.7)"); }); shape(q, r, null, INK, 5); } },
  milch: { h: 72, m: q => { shape(q, box(-22, -16, 44, 52, 3), "#fff", INK, 5); shape(q, poly([[-22, -16], [-13, -34], [13, -34], [22, -16]]), "#35a8ff", INK, 5); q.fillStyle = "#35a8ff"; q.beginPath(); q.moveTo(-19, 14); q.quadraticCurveTo(-8, 2, 0, 14); q.quadraticCurveTo(9, 24, 19, 12); q.lineTo(19, 33); q.lineTo(-19, 33); q.fill(); } },
  kaese: { h: 42, m: q => { shape(q, poly([[-42, 20], [-42, 0], [34, -22], [42, 0], [42, 20]]), "#ffc93c", INK, 5); q.beginPath(); q.moveTo(-42, 0); q.lineTo(42, 0); strich(q, 4, INK); for (const [x, y, r] of [[-20, 10, 5], [6, 11, 6.5], [28, 9, 4], [18, -9, 4]]) shape(q, ell(x, y, r, r * 0.8), "#e09a14", null); } },
  dose: { h: 46, m: q => { shape(q, box(-21, -23, 42, 46, 7), "#ff5a4f", INK, 5); q.fillStyle = "#fff"; q.fillRect(-18, -8, 36, 17); shape(q, ell(0, 0, 8), "#ff9a1f", INK, 3); q.fillStyle = "#d5dcea"; q.fillRect(-17, -20, 34, 5); q.fillRect(-17, 15, 34, 5); } },
  ananas: { h: 80, m: q => { for (const [x, w] of [[-20, -0.7], [20, 0.7], [-9, -0.3], [9, 0.3], [0, 0]]) shape(q, u => { u.moveTo(-9, -12); u.quadraticCurveTo(x - 6, -34, x * 1.3 + w * 6, -54); u.quadraticCurveTo(x + 10, -30, 9, -12); }, "#35c05a", INK, 4); const r = ell(0, 14, 25, 30); shape(q, r, "#ffb01f", null); inside(q, r, () => { q.beginPath(); for (let k = -3; k < 5; k++) { q.moveTo(-40, k * 15); q.lineTo(40, k * 15 + 34); q.moveTo(40, k * 15); q.lineTo(-40, k * 15 + 34); } strich(q, 3, "#b86a08"); }); shape(q, r, null, INK, 5); } },
  brot: { h: 26, m: q => { shape(q, box(-15, -74, 30, 148, 15), "#e6a24c", INK, 5); q.beginPath(); for (const y of [-46, -20, 6, 32]) { q.moveTo(-7, y + 8); q.lineTo(8, y - 3); } strich(q, 6, "#ffdfa0"); } },
  banane: { h: 40, m: q => { shape(q, u => { u.moveTo(-36, -18); u.quadraticCurveTo(-24, 22, 24, 16); u.quadraticCurveTo(40, 12, 42, -2); u.quadraticCurveTo(6, 4, -24, -24); u.closePath(); }, "#ffe14a", INK, 5); shape(q, ell(-31, -23, 5), "#7a5a2a", INK, 3); } },
};
export const ware = (c, n, x, y, rot = 0, sc = 1, sy = sc) => at(c, x, y, rot, sc, () => blit(c, layer("ek-" + n, -62, -84, 62, 84, WARE[n].m)), sy);

/** Wagen von der Seite, fährt nach +x; 0,0 = Boden mittig. Korb: Oberkante -132, Boden -52 */
const korb = q => { q.moveTo(-104, -140); q.lineTo(122, -124); q.lineTo(98, -50); q.lineTo(-78, -50); q.closePath(); };
export const wagenHinten = c => blit(c, layer("ek-whinten", -190, -210, 150, 10, q => { shape(q, korb, "rgba(24,34,74,.55)", INK, 9); }));
export function wagenVorn(c, s, dreh = 0, eier = 0) {
  blit(c, layer("ek-wvorn" + s.col, -190, -210, 150, 10, q => {
    rohr(q, u => { u.moveTo(-80, -52); u.lineTo(-70, -26); u.lineTo(92, -26); u.moveTo(-104, -140); u.lineTo(-138, -164); }, 9, "#c3cde0");
    inside(q, korb, () => { q.beginPath(); for (let x = -90; x < 130; x += 27) { q.moveTo(x, -150); q.lineTo(x * 0.8 + 2, -46); } for (const y of [-112, -82]) { q.moveTo(-120, y - 6); q.lineTo(130, y + 4); } strich(q, 9, INK); strich(q, 4.5, "#eef3fc"); });
    shape(q, korb, null, INK, 15); shape(q, korb, null, "#dfe6f2", 7); q.beginPath(); q.moveTo(-104, -140); q.lineTo(122, -124); strich(q, 19, INK); strich(q, 11, s.col);
    q.beginPath(); q.moveTo(-128, -160); q.lineTo(-156, -172); strich(q, 24, INK); strich(q, 15, s.col); q.beginPath(); q.moveTo(-132, -165); q.lineTo(-152, -174); strich(q, 4, "rgba(255,255,255,.7)");
  }));
  for (const [x, e] of [[-62, 0], [86, eier]]) at(c, x + e * 10, -16, e * 0.5, 1, () => { shape(c, poly([[-9, -14], [9, -14], [5, 4], [-5, 4]]), "#8fa0c4", INK, 4); c.save(); c.scale(1 - Math.abs(e) * 0.25, 1); shape(c, ell(0, 0, 17), "#3a4568", INK, 5); shape(c, ell(0, 0, 7), "#fff", INK, 3); c.rotate(dreh); c.beginPath(); c.moveTo(9, 0); c.lineTo(13, 0); strich(c, 4, "#9fb0d8"); c.restore(); });
}
export const handschuh = (c, x, y, r = 13) => shape(c, ell(x, y, r, r), "#fff", INK, 4.5);
export { clamp, shade };
