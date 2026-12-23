// Rahmen "Zahnrad": Kupferrohr als Ring, sechs Zahnräder in drei Größen, die wirklich greifen, unten Manometer und Dampf.
// Einheit = r, Mitte 0/0. Zahnstellung wird aus Zähnezahl und Berührungswinkel gerechnet, nie geschätzt.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, RAD = PI / 180, STILL = 3.05, TAKT = 4, MODUL = 0.073, ZAHN = 0.058;
const MESS = "#ffcb3d", KUPF = "#ee6a45", STAHL = "#9cc0f2", TUERKIS = "#35d0bd", ROT = "#ff4056";
const DUNKEL = { [MESS]: "#dd8412", [KUPF]: "#9c2f2c", [STAHL]: "#4a69b4", [TUERKIS]: "#14807f" };
const klemm = v => Math.min(1, Math.max(0, v)), weich = v => (v = klemm(v), v * v * (3 - 2 * v)), polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
const metall = (c, x, y, r, col) => { const g = c.createLinearGradient(x - r * 0.8, y - r * 0.8, x + r * 0.8, y + r * 0.8); g.addColorStop(0, shade(col, 0.55)); g.addColorStop(0.42, col); g.addColorStop(1, DUNKEL[col]); return g; };
function rand(c, wege, lw) { [["#fff", 4], [INK, 1.9]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = lw * w; wege.forEach(f => { f(); c.stroke(); }); }); }
const strich = (c, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(); };

// ---------- Zahnräder ----------
/** Rad mit n Zähnen auf Winkel w (Grad) und Radius R des Rings */
const neu = (n, w, R, col) => { const [x, y] = polar(w * RAD, R); return { n, w: w * RAD, x, y, rt: n * MODUL / 2, a: 0, col }; };
/** Nachbar von g: Abstand = Summe der Teilkreise, Drehung so, dass seine Zähne in die Lücken greifen; seite 1 = Uhrzeigersinn */
function nachbar(g, n, R, col, seite) {
  const d = (g.n + n) * MODUL / 2, q = Math.hypot(g.x, g.y), h = neu(n, g.w / RAD + seite * Math.acos((q * q + R * R - d * d) / (2 * q * R)) / RAD, R, col), al = Math.atan2(h.y - g.y, h.x - g.x);
  h.a = al + PI - (0.5 - (al - g.a) * g.n / TAU) * TAU / n; return h;
}
function radPfad(c, { x, y, rt, n, a }) {
  const st = TAU / n; c.beginPath();
  for (let k = 0; k < n; k++) [[-ZAHN, -0.33], [ZAHN * 0.9, -0.19], [ZAHN * 0.9, 0.19], [-ZAHN, 0.33]].forEach(([q, d]) => { const m = a + (k + d) * st; c.lineTo(x + Math.cos(m) * (rt + q), y + Math.sin(m) * (rt + q)); });
  c.closePath();
}
function rad(c, g, lw) {
  const { x, y, a, col } = g, ri = g.rt - ZAHN, sp = g.n > 9 ? 5 : g.n > 7 ? 4 : 0; radPfad(c, g); strich(c, INK, lw * 1.6); c.fillStyle = metall(c, x, y, g.rt, col); c.fill();
  if (sp) { // große Speichenlöcher in einem Zug
    c.beginPath(); for (let k = 0; k < sp; k++) { const m = a + (k + 0.5) * TAU / sp, d = PI / sp; c.moveTo(x + Math.cos(m - d * 0.7) * ri * 0.76, y + Math.sin(m - d * 0.7) * ri * 0.76); c.arc(x, y, ri * 0.76, m - d * 0.7, m + d * 0.7); c.arc(x, y, ri * 0.42, m + d * 0.45, m - d * 0.45, true); c.closePath(); }
    c.fillStyle = "#2d2350"; c.fill(); strich(c, INK, lw * 0.7);
  } else { circ(c, x, y, ri * 0.68); c.fillStyle = shade(col, -0.22); c.fill(); }
  c.beginPath(); c.arc(x, y, ri * 0.89, PI * 1.05, PI * 1.65); strich(c, "rgba(255,255,255,.8)", ri * 0.11);
  circ(c, x, y, ri * (sp ? 0.27 : 0.36)); c.fillStyle = shade(col, 0.5); c.fill(); strich(c, INK, lw * 0.8);
}

// ---------- Rohr, Dampf, Manometer ----------
/** Kupferrohr zwischen den Winkeln a0 und a1 (Grad) */
function rohr(c, a0, a1, lw) {
  const R = 0.985, b = 0.12, ring = (q, col, w) => { c.beginPath(); c.arc(0, 0, q, a0 * RAD, a1 * RAD); strich(c, col, w); };
  ring(R, INK, b + lw * 1.9); ring(R, metall(c, 0, 0, 1.1, KUPF), b); ring(R - 0.035, "rgba(90,15,40,.35)", 0.04); ring(R + 0.025, "rgba(255,255,255,.55)", 0.03);
}
/** Teil am Ring (Schelle oder Düse): Kasten von Radius r0 bis r1, halbe Breite b */
function kasten(c, a, r0, r1, b, col, lw, aussen) {
  c.save(); c.rotate(a * RAD); const p = () => { c.beginPath(); c.roundRect(r0, -b, r1 - r0, b * 2, 0.035); };
  if (aussen) rand(c, [p], lw); else { p(); strich(c, INK, lw * 1.7); }
  p(); c.fillStyle = metall(c, (r0 + r1) / 2, 0, b * 1.4, col); c.fill(); c.restore();
}
/** Dampfwolke aus drei großen Ballen: schießt von x/y in Richtung w, wächst, verpufft; k 0..1 */
function dampf(c, x, y, w, weit, s, k, lw) {
  if (k <= 0 || k >= 1) return; const q = 1 - (1 - k) ** 3, g = s * (0.4 + 0.6 * q) * (1 - 0.7 * weich((k - 0.7) / 0.3)), [dx, dy] = polar(w, weit * q);
  const b = [[-0.95, 0.12, 0.62], [0, -0.2, 1], [0.95, 0.15, 0.72]], ballen = (d, u0, m0, col) => { c.beginPath(); b.forEach(([u, v, m]) => { const bx = x + dx + (u + u0) * g, by = y + dy + (v + u0) * g, rr = m * g * m0 + d; c.moveTo(bx + rr, by); c.arc(bx, by, rr, 0, TAU); }); c.fillStyle = col; c.fill(); };
  ballen(lw * 1.9, 0, 1, "#fff"); ballen(lw * 0.95, 0, 1, INK); ballen(0, 0, 1, "#bcd6ff"); ballen(0, -0.08, 0.86, "#fff");
}
/** Druck 0..1: steigt langsam, wird mit dem Dampf abgelassen */
const druck = u => (u < 0.66 ? 0.12 + weich(u / 0.66) * 0.84 : 0.96 - weich((u - 0.66) / 0.24) * 0.84);
function manometer(c, y, s, p, t, lw) {
  const kreis = (q, col) => { circ(c, 0, y, s * q); c.fillStyle = col; c.fill(); }, w = v => PI * (0.82 + v * 1.36), zeiger = w(p + (p > 0.8 ? Math.sin(t * 26) * 0.03 : 0));
  kreis(1, metall(c, 0, y, s, MESS)); kreis(0.76, "#fffaf0"); strich(c, INK, lw * 0.8); c.lineCap = "butt";
  [["#2fc968", 0, 0.42], ["#ffc21f", 0.42, 0.72], [ROT, 0.72, 1]].forEach(([col, a, b]) => { c.beginPath(); c.arc(0, y, s * 0.57, w(a), w(b)); strich(c, col, s * 0.26); }); c.lineCap = "round";
  const [ex, ey] = polar(zeiger, s * 0.6); c.beginPath(); c.moveTo(-ex * 0.3, y - ey * 0.3); c.lineTo(ex, y + ey); strich(c, INK, s * 0.14); kreis(0.17, INK);
  c.beginPath(); c.arc(0, y, s * 0.88, PI * 1.08, PI * 1.6); strich(c, "rgba(255,255,255,.9)", s * 0.09);
}

const maschine = {
  idee: "Sechs Zahnräder in drei Größen drehen sich an einem Kupferrohr, das Manometer steigt und lässt seitlich Dampf ab",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const c = ctx, tt = t ?? STILL, u = (tt % TAKT) / TAKT, p = druck(u), lw = lw0 / r; c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
    if (layer === "back") { rand(c, [() => circ(c, 0, 0, 1.045)], lw); rohr(c, 0, 360, lw); }
    else {
      const L = neu(11, -160, 1.11, MESS), R = neu(9, -4, 1.16, STAHL); L.a = tt * 0.7; R.a = 0.2 - tt * 0.85;
      const g = [nachbar(L, 6, 1.24, TUERKIS, 1), nachbar(L, 7, 1.2, KUPF, -1), nachbar(R, 7, 1.2, MESS, -1), nachbar(R, 6, 1.26, KUPF, 1), L, R];
      // Räder vor der Frisur, aber hinter dem Rohr; oben bleibt Platz für Haare und Hüte
      c.save(); c.beginPath(); c.rect(-2, -2, 4, 4); c.arc(0, 0, 0.98, 0, TAU, true); c.clip("evenodd"); rand(c, [() => { c.beginPath(); c.arc(0, 0, 1, -50 * RAD, -112 * RAD); }, ...g.map(h => () => radPfad(c, h))], lw); g.forEach(h => rad(c, h, lw)); c.restore();
      rohr(c, -50, 248, lw); [-50, 248].forEach(a => kasten(c, a, 0.9, 1.09, 0.055, MESS, lw, true));
      const k = (u - 0.66) / 0.26, gr = 0.34 * (1 + weich((p - 0.7) / 0.25) * 0.05), rund = () => circ(c, 0, 1.17, gr);
      [-1, 1].forEach(s => { dampf(c, s * 0.5, 1.2, s > 0 ? -0.12 : PI + 0.12, 0.5, 0.2, k, lw); kasten(c, 90 - s * 21, 0.98, 1.28, 0.095, KUPF, lw, true); });
      rand(c, [rund], lw); manometer(c, 1.17, gr, p, tt, lw);
    }
    c.restore();
  },
};

export const varianten = [maschine];
