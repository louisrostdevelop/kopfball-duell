// Gemeinsamer Dominostein der drei Skizzen: Quader in Schrägsicht, kippt um die untere rechte Kante (w = Winkel, 0 = steht)
import { INK, TAU, L } from "../kit.js";
/** Augen eines Dominofelds, u hoch 0..1, v quer 0..1 (eine Hälfte) */
export const AUGEN = { 1: [[.5, .5]], 2: [[.24, .25], [.76, .75]], 3: [[.22, .22], [.5, .5], [.78, .78]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.24, .24], [.76, .24], [.24, .76], [.76, .76], [.5, .5]], 6: [[.25, .2], [.25, .5], [.25, .8], [.75, .2], [.75, .5], [.75, .8]] };
/** f: { kante, vorn, hinten, auge, augeH }; n: [untere, obere] Augenzahl; blick: Schreckaugen statt oberer Augen (0..1) */
export function stein(c, x, y, h, w, f, n = [3, 5], blick = 0) {
  const th = h * 0.17, dx = h * 0.27, dy = -h * 0.14, co = Math.cos(w), si = Math.sin(w);
  const p = (a, b) => [x + a * co - b * si, y + a * si + b * co], A = p(-th, 0), B = p(0, 0), C = p(0, -h), D = p(-th, -h);
  c.lineWidth = Math.min(L + 1, h * 0.05); c.strokeStyle = INK;
  const seite = (P, Q, col, auge, oben) => {   // Fläche von Kante P-Q in die Tiefe
    c.beginPath(); c.moveTo(...P); c.lineTo(...Q); c.lineTo(Q[0] + dx, Q[1] + dy); c.lineTo(P[0] + dx, P[1] + dy); c.closePath(); c.fillStyle = col; c.fill(); c.stroke();
    if (!auge) return;
    c.save(); c.transform(dx, dy, Q[0] - P[0], Q[1] - P[1], P[0], P[1]); c.fillStyle = auge; c.beginPath(); c.rect(.12, .488, .76, .024);
    for (const k of [0, 1]) if (!(k && oben)) for (const [v, u] of AUGEN[n[k]]) { const uu = (u + k) * 0.5; c.moveTo(v + .12, uu); c.ellipse(v, uu, .12, .056, 0, 0, TAU); }
    c.fill();
    if (oben) {
      for (const v of [.28, .74]) { c.fillStyle = INK; c.beginPath(); c.ellipse(v, .77, .25, .115, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(v, .77, .19, .087, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(v - .06, .765, .085, .04, 0, 0, TAU); c.fill(); }
      c.fillStyle = INK; c.beginPath(); c.ellipse(.5, .6, .13, .015 + .035 * oben, 0, 0, TAU); c.fill();
    }
    c.restore();
  };
  // sichtbar sind Flächen, deren Außenrichtung in die Tiefe zeigt
  if (co * dx + si * dy > 0) seite(B, C, f.vorn, f.auge, blick); else seite(A, D, f.hinten, f.augeH || f.auge, 0);
  if (si * dx - co * dy > 0) seite(D, C, f.oben || f.kante, null, 0);
  c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.lineTo(...C); c.lineTo(...D); c.closePath(); c.fillStyle = f.kante; c.fill(); c.stroke();
}
/** Reihe zeichnen: gefallene von rechts nach links (liegen aufeinander), stehende von links nach rechts */
export function reihe(l, malen) {
  for (let i = l.length - 1; i >= 0; i--) if (l[i].w > 0.75) malen(l[i], i);
  for (let i = 0; i < l.length; i++) if (l[i].w <= 0.75) malen(l[i], i);
}
/** Kippwinkel: beschleunigt, prallt am Ende einmal kurz nach */
export const kipp = (k, ende) => (k <= 0 ? 0 : k < 1 ? ende * k * k : ende - Math.max(0, Math.sin((k - 1) * 7)) * 0.06 * Math.max(0, 1 - (k - 1) * 2));
