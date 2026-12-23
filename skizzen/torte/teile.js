// Gemeinsames der drei Torten-Skizzen: Torte, Sahne, Kirsche, Wunderkerze, das große Schleckergesicht
import { charById } from "/js/content/config.js";
import { GOAL_W, INK, L, TAU, W, at, blit, box, drawHead, ell, glow, inside, layer, mix, rng, rohr, shade, shape, smooth, strich } from "/skizzen/h.js";
export const ROSA = "#ff86bd", ROSA2 = "#e45a9c", CREME = "#fff3d6", SCHOKO = "#7a3d22", TEIG = "#ffcf6b", SAHNE2 = "#f1cfe6", ROT = "#ff3048";
export const versteckt = () => ({ dy: 4000, feet: true });
/** Welt-x eines Spielers in Feld-Koordinaten (Endgröße der Kamerafahrt) */
export const feldX = (s, k) => (s.pos.length ? (s.pos[k] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende : k === s.i ? 300 : 650);
/** Ort nah am Gegner, aber frei vom Schützen; b = halbe Breite */
export const platz = (s, b, von, bis) => { const o = feldX(s, 1 - s.i), m = feldX(s, s.i), f = x => Math.max(0, b + 62 - Math.abs(x - m)) * 4 + Math.abs(x - o); let r = von; for (let x = von; x <= bis; x += 20) if (f(x) < f(r)) r = x; return r; };
const kreise = l => c => { for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
/** Sahne: Kreise mit gemeinsamer Kontur, unten rosa Schatten */
export const sahne = (c, l, lw = L) => { c.beginPath(); kreise(l)(c); strich(c, lw * 2, INK); c.fillStyle = SAHNE2; c.fill(); inside(c, kreise(l), () => { c.fillStyle = "#fff"; c.beginPath(); kreise(l.map(([x, y, r]) => [x - r * 0.12, y - r * 0.24, r]))(c); c.fill(); }); };
/** Ein Stockwerk: Oberkante y, Mitte 0 */
function stock(c, y, w, h, teig, guss, seed) {
  const e = w * 0.1, r = rng(seed), leib = q => { q.moveTo(-w, y); q.lineTo(-w, y + h); q.quadraticCurveTo(0, y + h + e * 2, w, y + h); q.lineTo(w, y); q.closePath(); };
  shape(c, leib, teig, INK, L + 1);
  inside(c, leib, () => { c.fillStyle = "rgba(120,20,80,.16)"; c.fillRect(w * 0.62, y, w, h + 40); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(-w + 9, y, 13, h + 30); });
  const n = Math.round(w / 15), st = 2 * w / n;   // Guss läuft in Nasen herunter
  shape(c, q => { q.moveTo(-w - 3, y); for (let i = 0; i < n; i++) { const x = -w + i * st, t = y + e * 0.9 * Math.sin((i + 0.5) / n * Math.PI) + (i % 2 ? r(9, 16) : r(24, h * 0.55)); q.lineTo(x, t - 8); q.quadraticCurveTo(x + st / 2, t + 12, x + st, t - 8); } q.lineTo(w + 3, y); q.ellipse(0, y, w + 3, e, 0, 0, Math.PI, true); q.closePath(); }, guss, INK, L);
  shape(c, ell(0, y, w - 6, e - 3), shade(guss, 0.22), null);
  for (let i = 0; i < w / 7; i++) { const x = r(-w * 0.86, w * 0.86), col = ["#ffe14d", "#35d6ff", "#fff", "#7ff0a0"][i % 4]; at(c, x, y + e * 0.4 + r(0, 14), r(0, 3), 1, () => { c.fillStyle = col; c.fillRect(-6, -2.5, 12, 5); }); }
}
const tupfen = (c, y, w, n) => { const e = w * 0.1; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, x = u * w, yy = y + e * Math.sqrt(1 - u * u); sahne(c, [[x, yy, 13], [x, yy - 10, 8]], 4); } };
export const kirsche = (c, x, y, r = 25) => at(c, x, y, 0, r / 25, () => { shape(c, q => { q.moveTo(2, -18); q.quadraticCurveTo(6, -44, 24, -52); }, null, INK, 10); c.beginPath(); c.moveTo(2, -18); c.quadraticCurveTo(6, -44, 24, -52); strich(c, 4, "#4fae3a"); shape(c, ell(0, 0, 25, 23), ROT, INK, L); c.beginPath(); c.arc(-2, 0, 15, 3.4, 4.5); strich(c, 6, "#ffc3cb"); });
/** Dreistöckige Torte, Boden bei 0, 330 breit, 250 hoch, mit Kirsche 300 */
export const torte = (c, o = {}) => blit(c, layer("to-torte" + !!o.ohne, -190, -320, 190, 40, k => {
  stock(k, -92, 150, 82, CREME, ROSA, 7); tupfen(k, -6, 152, 11);
  stock(k, -168, 104, 74, "#bff3e2", SCHOKO, 21); tupfen(k, -92, 106, 8);
  stock(k, -232, 62, 62, CREME, ROSA, 5); tupfen(k, -168, 64, 5);
  if (!o.ohne) { sahne(k, [[-14, -242, 15], [14, -242, 15], [0, -252, 15]], 4); kirsche(k, 0, -276, 22); }
}));
/** Umriss der Torte zum Beschneiden */
export const umriss = c => { c.rect(-154, -96, 308, 104); c.rect(-107, -172, 214, 80); c.rect(-65, -236, 130, 70); };
/** Stockwerk einzeln (Rest nach dem Platsch): Oberkante -h */
export const boden = c => blit(c, layer("to-boden", -190, -130, 190, 40, k => { stock(k, -92, 150, 82, CREME, ROSA, 7); tupfen(k, -6, 152, 11); }));
/** Wunderkerze: Fuß bei 0,0, k an 0..1; Strahlen drehen ruhig, nichts blitzt */
export function kerze(c, t, k, len = 78, calm) {
  rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -len); }, 5, "#aab4cc"); if (k <= 0.02) return;
  at(c, 0, -len, calm ? 0.2 : t * 1.6, k, () => {
    glow(c, 0, 0, 74, "255,205,70", 0.85); const p = q => { for (let i = 0; i < 11; i++) { const u = i / 11 * TAU, r = 31 + 11 * Math.sin(i * 2.4 + (calm ? 0 : t * 12)); q.moveTo(Math.cos(u) * 13, Math.sin(u) * 13); q.lineTo(Math.cos(u) * r, Math.sin(u) * r); } };
    c.beginPath(); p(c); strich(c, 11, INK); strich(c, 5, "#ffd23c"); shape(c, ell(0, 0, 11), "#fff8cf", null);
  });
}
/** Sahnehaube mit Kirsche und Kerze; Fuß bei 0,0 (Scheitel). haube, kir, licht: 0..1 */
export function haube(c, t, { h = 1, kir = 1, licht = 1, fall = 0, quer = 0, calm } = {}) {
  if (h > 0.02) at(c, 0, 0, 0, h, () => { if (kir > 0 && !quer) at(c, -30, -16, -0.42, 1, () => kerze(c, t, licht, 74, calm)); blit(c, layer("to-haube", -90, -70, 90, 40, k => { sahne(k, [[-46, 4, 21], [-16, 9, 23], [18, 9, 23], [48, 4, 20], [-26, -14, 22], [22, -14, 22], [0, -26, 23]]); k.beginPath(); k.moveTo(-34, -10); k.quadraticCurveTo(0, 8, 34, -12); strich(k, 4, SAHNE2); })); });
  if (kir > 0) kirsche(c, 4 + quer, -56 - fall, 27);
}
/**
 * Großes Gesicht des Gegners, Radius 100, Mitte 0,0, blickt nach d. mood, look: drawHead; bart 0..1; leck -1..1 Zunge wandert über die Oberlippe,
 * null = drin; backen 0..1 Hamsterbacken; kau: Mund zu und kaut (Phase)
 */
export function gesicht(c, s, { d = -1, mood, look, bart = 1, leck = null, backen = 0, kau = null, t = s.t } = {}) {
  drawHead(c, s.gegner, 0, 0, 100, { dir: d, mood, look: look ?? (d > 0 ? 0 : Math.PI), t });
  const fx = 14 * d, haut = charById(s.gegner).skin;
  if (backen > 0.02) for (const f of [-1, 1]) { const w = kau == null ? 0 : Math.sin(kau + f * 1.2) * 5; shape(c, ell(fx + f * (52 + 24 * backen), 40 + w, (30 + 18 * backen), (26 + 18 * backen) + w), haut, null); c.beginPath(); c.ellipse(fx + f * (52 + 24 * backen), 40 + w, 30 + 18 * backen, 26 + 18 * backen + w, 0, f > 0 ? -1.9 : 1.2, f > 0 ? 1.9 : 5.05); strich(c, 7, INK); c.save(); c.globalAlpha *= 0.4; shape(c, ell(fx + f * (62 + 24 * backen), 38 + w, 17, 13), "#ff6a80", null); c.restore(); }
  if (bart > 0.02) at(c, fx, 40, 0, bart, () => blit(c, layer("to-bart", -90, -50, 90, 110, k => sahne(k, [[-20, -15, 19], [20, -15, 19], [-47, -8, 18], [47, -8, 18], [-60, 12, 17], [60, 12, 17], [-50, 34, 20], [50, 34, 20], [-26, 52, 23], [26, 52, 23], [2, 64, 24], [8, 86, 13], [0, 20, 46]], 5))));
  at(c, fx, 40, 0, 1, () => {
    if (kau != null) { const w = Math.sin(kau); c.beginPath(); c.moveTo(-20, 16 + w * 3); c.quadraticCurveTo(w * 9, 24 + w * 4, 20, 15 - w * 3); strich(c, 8, INK); return; }
    const m = q => { q.moveTo(-31, 5); q.quadraticCurveTo(0, 15, 31, 5); q.quadraticCurveTo(28, 46, 0, 46); q.quadraticCurveTo(-28, 46, -31, 5); q.closePath(); };
    shape(c, m, "#8c1f3a", null); inside(c, m, () => { if (leck == null) shape(c, box(-32, 0, 64, 17, 3), "#fff", null); shape(c, ell(0, 44, 23, 14), "#ff6f91", null); }); shape(c, m, null, INK, 6);
    if (leck != null) { const x = leck * 47, y = -14 + Math.abs(leck) * 14; rohr(c, q => { q.moveTo(leck * 4, 30); q.quadraticCurveTo(leck * 34, 24 - (1 - Math.abs(leck)) * 10, x, y); }, 23, "#ff6f91"); c.beginPath(); c.moveTo(leck * 5, 30); c.quadraticCurveTo(leck * 34, 24 - (1 - Math.abs(leck)) * 10, x * 0.92, y + 2); strich(c, 4, "#d9426c"); }
  });
}
/** Sahnespritzer: feste Wurfbahnen aus der Zeit k seit dem Platsch */
export function spritzer(c, x, y, k, n, al = 1, weit = 1) {
  if (k <= 0) return; const r = rng(31), m = layer("to-klecks", -30, -30, 30, 30, q => sahne(q, [[0, 0, 15], [12, 6, 10], [-11, 7, 9]], 4));
  for (let i = 0; i < n; i++) { const f = i % 2 ? 1 : -1, vx = f * r(330, 860) * weit, vy = r(-560, -120), g = r(0.55, 1.25), yy = y + vy * k + 1500 * k * k, liegt = yy > -8; if (liegt && i % 3) continue; const e = liegt ? Math.min(k, 0.6) : k; at(c, x + f * 90 + vx * e, liegt ? -5 : yy, liegt ? 0 : k * 8, g * al, () => blit(c, m), (liegt ? 0.45 : 1) * g * al); }
}
export { smooth, mix };
