// Gemeinsame Teile der Klopapier-Skizzen: Papierbahn, rollende Rolle, nackte Papprolle, Mumienwickel, Schleife
import { INK, TAU, auge, back, box, ell, inside, poly, rohr, shape, strich } from "/skizzen/h.js";
export const PAPIER = "#ffffff", SCHATT = "#d3def2", PAPPE = "#d39a60", PAPPE_D = "#a66f3c";
/** Papierbahn entlang eines Pfads, w breit, mit Perforation */
export function bahn(c, path, w, col = PAPIER) {
  c.save(); c.lineJoin = "round"; c.lineCap = "butt"; c.beginPath(); path(c); strich(c, w + 10, INK); strich(c, w, col);
  c.setLineDash([4, 52]); strich(c, w, "#9fb2d6"); c.setLineDash([]); c.restore();
}
/** Rolle von der Stirnseite: das Papploch ist der Mund; rot dreht nur die Wickel. blick -1..1, angst 0..1 */
export function rolle(c, R, rot, { blick = 0.35, tiefe = 1 } = {}) {
  const T = 40 * tiefe, loch = Math.min(40, R * 0.5);
  c.lineCap = "round"; c.beginPath(); c.moveTo(-T, -T * 0.28); c.lineTo(0, 0); strich(c, 2 * R + 12, INK); strich(c, 2 * R, SCHATT);
  shape(c, ell(0, 0, R), PAPIER, INK, 5);
  c.save(); c.rotate(rot); c.beginPath(); for (let r = loch + 13; r < R - 6; r += 15) { c.moveTo(r, 0); c.arc(0, 0, r, 0, 4.9); } strich(c, 4, "#b9c8e6"); c.restore();
  const m = Math.min(1, R / 110), ey = -loch - 24 * m, er = 26 * m + 3;
  shape(c, ell(0, 8, loch + 8, loch + 8), PAPPE, INK, 4); shape(c, ell(2, 10, loch - 5, loch - 5), "#4a2413", INK, 3);
  inside(c, ell(2, 10, loch - 6), () => shape(c, ell(2, 10 + loch * 0.75, loch * 0.7, loch * 0.5), "#ff7a8a", null));
  auge(c, -er * 1.02, ey, er, blick); auge(c, er * 1.02, ey, er, blick);
}
/** Nackte Papprolle, steht auf 0,0. h Höhe, w halbe Breite. bein: Spreizung, arme: [[xEllbogen,yE,xHand,yHand] links, rechts] */
export function pappe(c, h, w, { arme, bein = 1, blick = 0.2, mund = "o", rot = 0, augen = 1, beine = 34 } = {}) {
  const u = -beine, o = u - h, f = 0.26;
  if (beine) { rohr(c, q => { q.moveTo(-w * 0.45, u); q.lineTo(-w * 0.45 * bein, -6); q.moveTo(w * 0.45, u); q.lineTo(w * 0.45 * bein, -6); }, 9, PAPPE_D); for (const s of [-1, 1]) shape(c, ell(s * w * 0.45 * bein + 7, -4, 17, 9), PAPPE_D, INK, 4); }
  const leib = q => { q.moveTo(-w, o); q.lineTo(-w, u); q.ellipse(0, u, w, w * f, 0, Math.PI, 0, true); q.lineTo(w, o); q.closePath(); };
  shape(c, leib, PAPPE, null);
  inside(c, leib, () => { c.fillStyle = "rgba(120,66,24,.35)"; c.fillRect(w * 0.45, o - 20, w, h + 60); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-w * 0.8, o - 20, w * 0.18, h + 60); c.beginPath(); for (let y = o - 40; y < u + 90; y += h * 0.36) { c.moveTo(-w, y + w * 0.9); c.lineTo(w, y - w * 0.3); } strich(c, 4, PAPPE_D); });
  shape(c, leib, null, INK, 6);
  shape(c, ell(0, o, w, w * f), PAPPE, INK, 6); shape(c, ell(0, o + 2, w * 0.76, w * f * 0.62), "#4a2413", INK, 3);
  // angeklebte Papierfetzen
  shape(c, poly([[-w, o + h * 0.1], [-w * 0.5, o + h * 0.14], [-w * 0.62, o + h * 0.24], [-w, o + h * 0.27]]), PAPIER, INK, 3);
  const ey = o + h * 0.36, er = w * 0.32 * augen; if (rot) { c.fillStyle = `rgba(255,70,80,${0.6 * rot})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * w * 0.62, ey + er * 1.5, w * 0.23, w * 0.15, 0, 0, TAU); c.fill(); } }
  auge(c, -er * 1.03, ey, er, blick); auge(c, er * 1.03, ey, er, blick);
  if (mund === "o") shape(c, ell(0, ey + er * 2, er * 0.42, er * 0.55), "#4a2413", INK, 3);
  else { c.beginPath(); const y = ey + er * 1.9; c.moveTo(-er * 0.8, y); c.quadraticCurveTo(-er * 0.4, y - 9, 0, y); c.quadraticCurveTo(er * 0.4, y + 9, er * 0.8, y); strich(c, 5, INK); }
  if (arme) for (const [k, a] of arme.entries()) { const s = k ? 1 : -1; rohr(c, q => { q.moveTo(s * w * 0.95, o + h * 0.6); q.quadraticCurveTo(a[0], a[1], a[2], a[3]); }, 9, PAPPE_D); shape(c, ell(a[2], a[3], 10), PAPPE_D, INK, 4); }
}
/** Wickel um einen Kopf (Mitte 0,0, Radius r): k 0..1 von unten nach oben, ein Sehschlitz bleibt frei */
export function wickel(c, r, k) {
  const R = r * 1.13, l = [[0.92, 0.34, 0.08], [0.7, 0.32, -0.1], [0.46, 0.3, 0.09], [-0.42, 0.3, -0.07], [-0.66, 0.34, 0.1], [-0.94, 0.36, -0.09]], n = Math.min(6, Math.ceil(k * 6 - 0.01));
  if (n <= 0) return; const lw = Math.max(2.5, r * 0.045);
  const teil = (von, bis) => { const y = l[von], z = l[bis]; return q => q.rect(-R * 1.3, (z[0] - z[1] * 0.5) * r - (bis === 5 ? r : 0) - lw * 2, R * 2.6, (y[0] + y[1] * 0.5 - z[0] + z[1] * 0.5) * r + lw * 4 + (von ? 0 : r) + (bis === 5 ? r : 0)); };
  for (const [von, bis] of [[0, Math.min(n - 1, 2)], [3, n - 1]]) {
    if (bis < von) continue;
    inside(c, teil(von, bis), () => {
      inside(c, ell(0, 0, R), () => { for (let i = von; i <= bis; i++) { const [y, b, s] = l[i], x = R * 1.1, h = b * r * 0.62; shape(c, poly([[-x, (y - s) * r - h], [x, (y + s) * r - h], [x, (y + s) * r + h], [-x, (y - s) * r + h]]), i % 2 ? "#e6edfa" : PAPIER, "#6d7ea8", lw); } c.beginPath(); c.arc(-r * 0.12, -r * 0.1, R * 1.02, -0.5, 1.9); strich(c, r * 0.13, "rgba(110,135,185,.35)"); });
      c.beginPath(); c.arc(0, 0, R, 0, TAU); strich(c, lw * 1.7, INK);
    });
  }
}
export function schleife(c, r, col, k = 1) {
  if (k <= 0.02) return; c.save(); c.scale(k, k); const lw = Math.max(2.5, r * 0.13);
  for (const s of [-1, 1]) { shape(c, q => { q.moveTo(0, 0); q.lineTo(s * r * 0.95, r * 0.85); q.lineTo(s * r * 0.5, r * 0.78); q.lineTo(s * r * 0.3, r * 1.1); q.closePath(); }, col, INK, lw); shape(c, q => { q.moveTo(0, 0); q.bezierCurveTo(s * r * 0.5, -r * 1.1, s * r * 1.7, -r * 0.9, s * r * 1.5, 0); q.bezierCurveTo(s * r * 1.45, r * 0.6, s * r * 0.5, r * 0.5, 0, 0); }, col, INK, lw); c.beginPath(); c.moveTo(s * r * 0.4, -r * 0.08); c.lineTo(s * r * 0.95, -r * 0.2); strich(c, lw, INK); }
  shape(c, ell(0, 0, r * 0.32, r * 0.36), col, INK, lw); c.restore();
}
