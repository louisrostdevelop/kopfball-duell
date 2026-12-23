// Gemeinsame Teile der drei Tauben-Skizzen: Taube mit Warnweste, Blaulicht-Mütze, Gegner in der Schlinge
import { COL, GOAL_W, INK, L, TAU, W, at, blit, box, clamp, drawHead, ell, glow, inside, layer, lin, poly, rohr, shape, strich } from "/skizzen/h.js";
export const F = "#93a4cc", D = "#6577a8", H = "#c3cfea", WESTE = "#eaff3d", LICHT = "#2f8bff", FUSS = "#ff7d5c";

let S = null;
export const merke = s => { S = s; };
/** Die echte Figur ist unsichtbar, solange ihre Kopie in der Szene spielt */
export const fort = () => (S && S.t < S.dur - 0.02 ? { dy: 5000, feet: true } : null);
export const gegenfarbe = s => (s.i ? COL.p1 : COL.p2);
export const feldX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende;
/** Platz X, nah am Gegner; [X-li, X+re] soll den Schützen freilassen */
export function platz(s, von, bis, li, re) {
  const g = clamp(feldX(s, 1 - s.i), von, bis), p = feldX(s, s.i); let best = g, b = 1e9;
  for (let x = von; x <= bis; x += 10) { const n = 6 * Math.max(0, Math.min(p + 60 - (x - li), x + re - (p - 60))) + Math.abs(x - g); if (n < b) { b = n; best = x; } }
  return best;
}
export const schuh = (c, x, y, rot, col, sc = 1) => at(c, x, y, rot, sc, () => {
  shape(c, q => { q.moveTo(-24, 0); q.lineTo(-22, -20); q.quadraticCurveTo(-10, -26, 2, -20); q.quadraticCurveTo(12, -12, 26, -10); q.quadraticCurveTo(34, -6, 32, 0); q.closePath(); }, col, INK, 5);
  shape(c, box(-25, -5, 59, 9, 4), "#fff", INK, 4); c.beginPath(); c.moveTo(-2, -18); c.lineTo(4, -12); c.moveTo(6, -15); c.lineTo(11, -9); strich(c, 3.5, "#fff");
});
/** Gegner im Gurt. x,y Kopfmitte; dreht um den oberen Ring; dehn: Höhe */
export function gegner(c, s, x, y, r, rot, o = {}) {
  at(c, x, y - r * 1.15, rot, 1, () => {
    c.translate(0, r * 1.15);
    c.beginPath(); c.arc(0, 0, r * 1.1, 0, TAU); strich(c, 20, INK); strich(c, 11, "#ff8a1f");
    drawHead(c, s.gegner, 0, 0, r, { dir: o.dir || -1, mood: o.mood || "sad", look: o.look ?? 0, t: s.t });
    at(c, 0, r * 0.95, o.fuss || 0, 1, () => schuh(c, 0, r * 0.52, 0, gegenfarbe(s), r / 46));
    if (o.ring !== false) { c.beginPath(); c.arc(0, -r * 1.24, 9, 0, TAU); strich(c, 12, INK); strich(c, 5, "#dfe6f2"); }
  }, o.dehn || 1);
}
/** Blaulicht: ruhiger Wechsel, zweimal je Sekunde */
export function blaulicht(c, x, y, k, t, calm) {
  const an = calm ? 1 : 0.5 + 0.5 * Math.sin(t * 12.5);
  glow(c, x, y - 10 * k, 62 * k, "90,180,255", 0.35 + 0.6 * an);
  at(c, x, y, 0, k, () => {
    shape(c, q => { q.moveTo(-13, 0); q.lineTo(-12, -13); q.quadraticCurveTo(-10, -25, 0, -25); q.quadraticCurveTo(10, -25, 12, -13); q.lineTo(13, 0); q.closePath(); }, an > 0.5 ? "#8fd4ff" : LICHT, INK, 4);
    c.beginPath(); c.moveTo(-5, -16); c.lineTo(-5, -7); strich(c, 4, "#fff");
  });
}
const kopf = art => layer("tb-kopf" + art, -46, -52, 60, 44, q => {
  shape(q, ell(0, 0, 27, 26), F, INK, L);
  inside(q, ell(0, 0, 25, 24), () => { q.fillStyle = H; q.beginPath(); q.ellipse(-4, -20, 22, 9, 0, 0, TAU); q.fill(); });
  shape(q, u => { u.moveTo(21, -6); u.quadraticCurveTo(44, -4, 48, 9); u.quadraticCurveTo(34, 11, 20, 9); u.closePath(); }, "#ffb02e", INK, 4); shape(q, ell(25, -5, 8, 6), "#fff", INK, 3);
  // Mütze
  shape(q, u => { u.moveTo(-26, -12); u.quadraticCurveTo(-28, -36, 0, -36); u.quadraticCurveTo(24, -36, 24, -16); u.lineTo(38, -13); u.quadraticCurveTo(12, -8, -26, -12); }, "#26356e", INK, 4);
  q.beginPath(); q.moveTo(-23, -19); q.lineTo(22, -21); strich(q, 4, WESTE);
  if (art === "mueh") { q.beginPath(); q.moveTo(0, -7); q.lineTo(14, 0); q.lineTo(0, 6); strich(q, 5, INK); }
  else if (art === "satt") { q.beginPath(); q.arc(8, 2, 8, Math.PI * 1.1, Math.PI * 1.95); strich(q, 5, INK); shape(q, ell(4, 13, 7, 4), "rgba(255,120,130,.7)", null); }
  else { shape(q, ell(8, -1, 10.5), "#ff9a1f", INK, 4); shape(q, ell(art === "hoch" ? 9 : 10, art === "hoch" ? -5 : -1, 4), INK, null); q.beginPath(); q.moveTo(-4, -10); q.lineTo(19, -9); strich(q, 5, INK); }
});
const leib = u => { u.moveTo(24, -92); u.bezierCurveTo(-4, -84, -58, -74, -56, -32); u.bezierCurveTo(-54, 2, -18, 2, 6, 1); u.bezierCurveTo(52, 0, 70, -30, 62, -56); u.bezierCurveTo(58, -74, 56, -84, 54, -92); u.closePath(); };
const rumpf = () => layer("tb-rumpf", -112, -110, 78, 12, q => {
  shape(q, poly([[-44, -46], [-104, -40], [-108, -22], [-98, -14], [-40, -14]]), D, INK, L); q.beginPath(); q.moveTo(-104, -30); q.lineTo(-56, -30); strich(q, 4, INK);
  shape(q, leib, F, null);
  inside(q, leib, () => {
    q.fillStyle = lin(q, -96, -68, [[0, "#39c79a"], [1, "#a068e0"]]); q.fillRect(0, -100, 80, 32);
    q.fillStyle = WESTE; q.beginPath(); q.moveTo(-34, -90); q.lineTo(0, -72); q.quadraticCurveTo(30, -60, 80, -72); q.lineTo(80, -14); q.quadraticCurveTo(20, 0, -34, -12); q.fill();
    q.fillStyle = "#b8d41a"; q.beginPath(); q.moveTo(-34, -22); q.quadraticCurveTo(20, -8, 80, -26); q.lineTo(80, -10); q.lineTo(-34, -4); q.fill();
    q.beginPath(); q.moveTo(-34, -36); q.quadraticCurveTo(20, -24, 80, -40); strich(q, 17, "#ff8a1f"); strich(q, 9, "#fff");
    q.beginPath(); q.moveTo(-34, -92); q.lineTo(-34, 6); q.moveTo(-10, -78); q.quadraticCurveTo(28, -60, 80, -72); strich(q, 4, INK);
  });
  shape(q, leib, null, INK, L);
});
const fluegel = far => layer("tb-fl" + far, -90, -96, 40, 14, q => {
  shape(q, u => { u.moveTo(22, 2); u.quadraticCurveTo(34, -44, 10, -86); u.quadraticCurveTo(-4, -90, -10, -78); u.quadraticCurveTo(-26, -86, -32, -68); u.quadraticCurveTo(-50, -74, -53, -54); u.quadraticCurveTo(-72, -54, -68, -36); u.quadraticCurveTo(-52, -4, -20, 4); u.closePath(); }, far ? D : H, INK, L);
  if (!far) { q.beginPath(); q.moveTo(-10, -72); q.lineTo(-2, -34); q.moveTo(-32, -60); q.lineTo(-18, -26); q.moveTo(-52, -44); q.lineTo(-34, -18); strich(q, 4, D); }
});
/** Taube, 0,0 = Bauch unten, schaut nach +x. o: art mueh|starr|hoch|satt, flug 0..1, ph Flügelphase, breit, nick Kopf-Ruck, gruss, licht */
export function taube(c, x, y, sc, o, t, calm) {
  const fl = o.flug || 0, w = calm ? (o.ph || 0) % 2 > 1 ? -0.5 : 0.95 : Math.sin(t * 38 + (o.ph || 0) * 2.1), sy = 0.2 + w * 0.8, b = o.breit || 1;
  at(c, x, y, o.rot || 0, sc * (o.dir || 1), () => {
    if (fl > 0.1) at(c, 14, -66, 0.35, 0.95, () => blit(c, fluegel(true)), sy * 0.95);
    if (!o.sitzt) for (const f of [-1, 1]) { const g = fl > 0.1 ? 0 : Math.max(0, Math.sin((o.schritt || 0) + (f > 0 ? Math.PI : 0))) * 9; rohr(c, q => { q.moveTo(4 + f * 14, -4); q.lineTo(4 + f * 14, 14 - g); if (fl < 0.1) { q.moveTo(-4 + f * 14, 15 - g); q.lineTo(18 + f * 14, 15 - g); } }, 5, FUSS); }
    at(c, 0, 0, 0, b, () => blit(c, rumpf()), sc && (o.hoch || 1));
    const n = o.nick || 0; at(c, 40 + n * 10, -(o.hoch || 1) * 108 + Math.abs(n) * 2, o.kopfRot || 0, 1, () => { blit(c, kopf(o.art || "starr")); blaulicht(c, -1, -35, 0.72, t + (o.ph || 0) * 0.1, calm); });
    if (fl > 0.1) at(c, -8, -58, 0, 1, () => blit(c, fluegel(false)), sy);
    else if (o.gruss) at(c, 6, -60, 1.0, 0.72, () => blit(c, fluegel(false)));
    else at(c, -6 * b, -62, -1.15, 0.72, () => blit(c, fluegel(false)));
    if (o.schweiss && !calm) for (let k = 0; k < 2; k++) { const q = (t * 2.4 + k / 2 + (o.ph || 0) * 0.3) % 1; at(c, 14 - q * 34, -138 - Math.sin(q * 3) * 14, -0.8, 0.9 * (1 - q * 0.5), () => tropfen(c)); }
    else if (o.schweiss) at(c, -6, -140, -0.6, 1, () => tropfen(c));
  }, sc);
}
const tropfen = c => shape(c, q => { q.moveTo(0, -12); q.quadraticCurveTo(10, 4, 0, 7); q.quadraticCurveTo(-10, 4, 0, -12); }, "#8fe0ff", INK, 3);
export const seil = (c, x0, y0, x1, y1, durch = 0) => rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + durch, x1, y1); }, 5, "#fff2c9");
export const brezel = (c, x, y, sc, rot) => at(c, x, y, rot, sc, () => { for (const [w, f] of [[17, INK], [9, "#c9782b"]]) { c.beginPath(); c.moveTo(-14, 14); c.bezierCurveTo(30, -4, 26, -28, 6, -16); c.quadraticCurveTo(0, -10, -6, -16); c.bezierCurveTo(-26, -28, -30, -4, 14, 14); strich(c, w, f); } c.fillStyle = "#fff"; for (const [a, b] of [[-17, -14], [16, -15], [0, 3], [19, -4]]) c.fillRect(a - 2, b - 2, 4, 4); });
/** Federn: fester Zufall, k Zeit seit dem Loslassen */
export function federn(c, x, y, k, n, breite = 150) { if (k <= 0 || k > 0.9) return; c.save(); c.globalAlpha *= 1 - k / 0.9; for (let i = 0; i < n; i++) { const u = ((i * 0.618) % 1) * 2 - 1, q = 1 - Math.exp(-k * 5); at(c, x + u * breite * q + Math.sin(k * 9 + i) * 8, y - (40 + (i % 3) * 22) * q + k * k * 170, u * 2 + Math.sin(k * 8 + i), 1, () => shape(c, q2 => { q2.moveTo(-16, 0); q2.quadraticCurveTo(0, -12, 16, 0); q2.quadraticCurveTo(0, 8, -16, 0); }, i % 2 ? H : F, INK, 3.5)); } c.restore(); }
