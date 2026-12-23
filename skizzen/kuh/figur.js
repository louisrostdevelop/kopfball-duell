// Die Kuh: Kopf von vorn (0,0 zwischen den Augen), Glocke, Gras; Fell weiß mit dunklen Flecken
import { INK, TAU, at, blit, ell, inside, layer, poly, rohr, shape, strich, welt, GOAL_W, W } from "/skizzen/h.js";
export const FELL = "#fffaf0", SCHATTEN = "#d9d5e6", FLECK = "#4a3a4c", ROSA = "#ffb3b8", ROSA2 = "#e88694", HORN = "#f3d48b";
export const feldX = (s, x) => (x - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
export const zuck = (t, t0) => (t > t0 && t < t0 + 0.24 ? Math.sin((t - t0) / 0.24 * TAU * 1.5) * (1 - (t - t0) / 0.24) : 0);
export const halme = (c, x, y, n = 5, l = 46, w = 0) => { for (let i = 0; i < n; i++) { const u = i - (n - 1) / 2; rohr(c, q => { q.moveTo(x + u * 7, y); q.quadraticCurveTo(x + u * 11, y + l * 0.7, x + u * 15 + w, y + l * (i % 2 ? 0.8 : 1)); }, 6, i % 2 ? "#3fae3a" : "#6fdc4f"); } };
export const blume = (c, x, y, r) => { for (let i = 0; i < 6; i++) shape(c, ell(x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r, r * 0.62), "#fff", INK, 3); shape(c, ell(x, y, r * 0.62), "#ffd23c", INK, 3); };
export const glocke = (c, x, y, rot, sc = 1) => at(c, x, y, rot, sc, () => { shape(c, ell(-rot * 30, 50, 9), "#8a5a10", INK, 4); shape(c, q => { q.moveTo(-14, 0); q.lineTo(14, 0); q.quadraticCurveTo(20, 28, 32, 46); q.lineTo(-32, 46); q.quadraticCurveTo(-20, 28, -14, 0); q.closePath(); }, "#ffc933", INK, 5); c.beginPath(); c.moveTo(-9, 10); c.quadraticCurveTo(-11, 24, -17, 36); strich(c, 5, "#fff3b8"); });
/** o: kau (-1..1), zuck, blick [x,y] je Auge, lid 0..1, dreh -1..1, froh, schnauze, maul(c) hinter der Schnauze, vorn(c) davor; k: Auflösung */
export function kopf(c, o = {}, k = 1) {
  const { kau = 0, zuck: z = 0, lid = 0.4, dreh = 0, froh = false, schnauze = 1, blick = null } = o, d = dreh * 22, sch = 1 - Math.abs(dreh) * 0.12;
  // Ohren
  for (const f of [-1, 1]) at(c, f * 56, -44, f * (0.16 - (froh ? 0.5 : 0)) + (f > 0 ? z * 0.6 : 0), 1, () => {
    shape(c, q => { q.moveTo(0, -16); q.quadraticCurveTo(f * 48, -36, f * 80, 4); q.quadraticCurveTo(f * 44, 32, 0, 18); q.closePath(); }, f < 0 ? FLECK : FELL, INK, 5);
    shape(c, q => { q.moveTo(f * 14, -4); q.quadraticCurveTo(f * 44, -18, f * 62, 4); q.quadraticCurveTo(f * 40, 16, f * 14, 8); q.closePath(); }, ROSA, null);
  });
  // Kiefer mahlt seitlich
  at(c, d * 1.5 + kau * 17 * schnauze, froh ? 106 : 92 + Math.abs(kau) * 7, kau * 0.06, schnauze, () => { shape(c, ell(0, 0, 50, 33), froh ? "#7c2440" : SCHATTEN, INK, 5); if (froh) inside(c, ell(0, 0, 47, 30), () => { shape(c, ell(0, 22, 30, 18), "#ff7d9c", null); }); });
  o.maul?.(c);
  at(c, d * 0.4, 0, 0, sch, () => blit(c, layer("kuh-schaedel" + k, -86, -126, 86, 96, q => {
    for (const f of [-1, 1]) { const h = u => { u.moveTo(f * 26, -62); u.quadraticCurveTo(f * 66, -72, f * 58, -118); u.quadraticCurveTo(f * 84, -76, f * 54, -46); u.closePath(); }; shape(q, h, HORN, INK, 5); }
    const s = u => { u.moveTo(0, -82); u.bezierCurveTo(62, -84, 74, -46, 68, -8); u.bezierCurveTo(64, 26, 50, 44, 50, 88); u.lineTo(-50, 88); u.bezierCurveTo(-50, 44, -64, 26, -68, -8); u.bezierCurveTo(-74, -46, -62, -84, 0, -82); u.closePath(); };
    shape(q, s, FELL, null); inside(q, s, () => { q.fillStyle = SCHATTEN; q.beginPath(); q.ellipse(72, 30, 24, 90, 0.1, 0, TAU); q.fill(); shape(q, u => { u.moveTo(-90, -90); u.lineTo(-18, -90); u.bezierCurveTo(-4, -50, -4, -10, -20, 14); u.bezierCurveTo(-34, 34, -60, 30, -90, 20); u.closePath(); }, FLECK, null); shape(q, ell(66, 40, 22, 16), FLECK, null); });
    shape(q, s, null, INK, 6);
    shape(q, poly([[-30, -80], [-34, -58], [-16, -66], [-12, -42], [2, -62], [12, -46], [16, -66], [34, -60], [26, -84], [4, -100]]), "#e8a04c", INK, 5);
  }, k)), 1);
  // Augen: weit auseinander, leicht auswärts, halb zu
  for (const f of [-1, 1]) { const x = f * 38 * sch + d, r = froh ? 23 : 21, bl = blick || [f * 5, 2]; shape(c, ell(x, -14, r, r * 1.1), "#fff", INK, 5); shape(c, ell(x + bl[0], -14 + bl[1], froh ? 10 : 8), INK, null); shape(c, ell(x + bl[0] + 3, -18 + bl[1], 3), "#fff", null);
    if (lid > 0) { inside(c, ell(x, -14, r - 1, r * 1.1 - 1), () => { c.fillStyle = f < 0 ? "#7d6679" : "#f0d9d2"; c.fillRect(x - 30, -44, 60, 6 + 50 * lid); }); const y = lid > 0.9 ? -4 : -38 + 50 * lid, w = Math.sqrt(Math.max(0, 1 - ((y + 14) / (r * 1.1)) ** 2)) * r; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); strich(c, 5, INK); } }
  // Schnauze
  at(c, d * 1.5, 68, kau * 0.025, schnauze, () => blit(c, layer("kuh-schnauze" + k, -84, -52, 84, 52, q => {
    const m = u => { u.moveTo(0, -42); u.bezierCurveTo(54, -44, 78, -18, 76, 8); u.bezierCurveTo(74, 40, 34, 36, 0, 32); u.bezierCurveTo(-34, 36, -74, 40, -76, 8); u.bezierCurveTo(-78, -18, -54, -44, 0, -42); u.closePath(); };
    shape(q, m, ROSA, null); inside(q, m, () => { shape(q, u => { u.rect(-90, -50, 180, 110); u.ellipse(-4, -18, 84, 46, 0, 0, TAU, true); }, ROSA2, null); shape(q, ell(-34, -28, 20, 7, -0.2), "#ffdfe0", null); }); shape(q, m, null, INK, 6);
    for (const f of [-1, 1]) shape(q, ell(f * 34, -5, 15, 11, f * 0.5), "#5a2540", INK, 4);
  }, k)));
  o.vorn?.(c);
}
