// Gemeinsames Eis der drei Eisberg-Skizzen: Der Berg ist ein Netz aus Flächen. Risse laufen an den Kanten entlang,
// und genau diese Flächen fliegen beim Zerspringen als Scherben davon.
import { INK, TAU, L, at, back, blit, eo, inside, layer, poly, rand, rng, shape, smooth, strich, welt } from "../kit.js";
export const EIS = ["#f4fdff", "#c3eefb", "#86d3f2", "#4aa6dd", "#2877bd"];

/** p: Punkte, f: Flächen [Ton, Punktnummern…], schnee: Vielecke der Schneekappen, rand: Punktnummern des Umrisses */
export function netz(name, p, f, umriss, schnee) {
  const flaechen = f.map(([ton, ...n]) => { const q = n.map(i => p[i]), x = q.reduce((m, v) => m + v[0], 0) / q.length, y = q.reduce((m, v) => m + v[1], 0) / q.length; return { ton, q, x, y, r: Math.max(...q.map(v => Math.hypot(v[0] - x, v[1] - y))) }; });
  const zahl = new Map(); for (const [, ...n] of f) n.forEach((a, i) => { const b = n[(i + 1) % n.length], k = a < b ? a + "," + b : b + "," + a; zahl.set(k, (zahl.get(k) || 0) + 1); });
  const kanten = [...zahl].filter(([, z]) => z > 1).map(([k]) => k.split(",").map(i => p[+i]));
  return { name, flaechen, kanten, umriss: poly(umriss.map(i => p[i])), schnee, x0: Math.min(...p.map(v => v[0])), x1: Math.max(...p.map(v => v[0])), y0: Math.min(...p.map(v => v[1])) };
}
const flaeche = (q, n, f) => {
  q.fillStyle = EIS[f.ton]; q.beginPath(); poly(f.q)(q); q.fill();
  inside(q, poly(f.q), () => { for (const s of n.schnee) { q.beginPath(); poly(s.map(([x, y]) => [x + 5, y + 13]))(q); q.fillStyle = "#9bdcf5"; q.fill(); } q.fillStyle = "#fff"; for (const s of n.schnee) { q.beginPath(); poly(s)(q); q.fill(); } });
};
export function ganz(c, n) {
  blit(c, layer("eis-" + n.name, n.x0 - 12, n.y0 - 12, n.x1 + 12, 40, q => {
    for (const f of n.flaechen) flaeche(q, n, f);
    q.beginPath(); for (const [a, b] of n.kanten) { q.moveTo(...a); q.lineTo(...b); } strich(q, 3, "rgba(255,255,255,.55)");
    shape(q, n.umriss, null, INK, L + 3);
  }));
}
/** Risse breiten sich vom Einschlag (x, y) aus, k 0..1 */
export function risse(c, n, x, y, k) {
  if (k <= 0) return; const l = n.kanten.map(([a, b]) => { const da = Math.hypot(a[0] - x, a[1] - y), db = Math.hypot(b[0] - x, b[1] - y); return da < db ? [a, b, da] : [b, a, db]; }), w = k * 420;
  c.beginPath();
  for (const [a, b, d] of l) { const u = Math.min(1, (w - d) / 90); if (u <= 0) continue; const dx = b[0] - a[0], dy = b[1] - a[1], e = Math.hypot(dx, dy); c.moveTo(...a); if (u > 0.4) c.lineTo(a[0] + dx * 0.4 * 1 - dy / e * 7, a[1] + dy * 0.4 + dx / e * 7); c.lineTo(a[0] + dx * u, a[1] + dy * u); }
  strich(c, 11, "#fff"); strich(c, 6, "#0d2f66");
}
/** Scherben: Wurfbahn aus der Zeit k seit dem Knall; bleiben als Brocken liegen. vorn: nur die großen, die auf uns zufliegen */
export function scherben(c, s, a, n, k, vorn, o = {}) {
  if (k < 0) return; const r = rng(o.saat || 5), weg = smooth((s.dur - s.t) / 0.2);
  n.flaechen.forEach((f, i) => {
    const nah = i % 5 === 2, vx = f.x * (o.weit || 3.3) + r(-120, 120) + (o.vx || 0), vy = f.y * 1.5 - r(220, 460), dreh = r(-7, 7), kl = r(34, 52) / f.r; if (nah !== vorn) return;
    if (nah && a.calm) return;
    const fy = f.y * (o.flach || 1); let x = f.x + vx * k, y = fy + vy * k + 1700 * k * k, g, w = dreh * k;
    if (nah) { const u = k * 2.1; x = f.x + (vx + Math.sign(f.x || 1) * 260) * u; y = f.y + vy * 0.5 * u + 1500 * u * u; g = 1 + u * 0.8; if (u > 0.95) return; }
    else { g = Math.max(kl, 1 - k * 2); const b = -f.r * g * 0.45; if (y > b) { const kk = (-vy + Math.sqrt(Math.max(0, vy * vy - 6800 * (fy - b)))) / 3400; y = b; x = f.x + vx * kk + vx * 0.08 * eo((k - kk) / 0.2); w = dreh * kk; } g *= weg; }
    if (g < 0.03) return;
    at(c, x, y, w, g, () => blit(c, layer("eis-" + n.name + i, -f.r - 8, -f.r - 8, f.r + 8, f.r + 8, q => { q.translate(-f.x, -f.y); flaeche(q, n, f); shape(q, poly(f.q), null, INK, L + 2); }, 0.8)));
  });
}
/** Berg bricht durch den Rasen: beschneidet am Boden und legt Schollen davor */
export function auftauchen(c, b, k, malen) {
  const w = eo(k * 2);
  shape(c, q => q.ellipse(0, 4, (b + 26) * w, 20 * w, 0, 0, TAU), "#0c3d2c", INK, 4);
  c.save(); c.beginPath(); c.rect(-b - 200, -900, 2 * b + 400, 906); c.clip(); malen(); c.restore();
}
export function schollen(c, b, g) {
  if (g < 0.03) return; const r = rng(23);
  for (let i = 0; i < 11; i++) { const x = (i / 10 * 2 - 1) * (b + 14), h = r(20, 40), w = r(24, 36), ton = i % 3; at(c, x, 12, r(-0.25, 0.25), g, () => { shape(c, poly([[-w, 2], [-w * 0.7, -h * 0.8], [w * 0.1, -h], [w * 0.9, -h * 0.5], [w, 2]]), EIS[ton ? 1 : 0], INK, L); c.fillStyle = EIS[ton ? 3 : 2]; c.beginPath(); poly([[w * 0.1, -h + 4], [w * 0.8, -h * 0.5], [w * 0.88, 0], [w * 0.2, 0]])(c); c.fill(); }); }
}
export function splitter(s, a, x, y, n, kraft = 1) {
  for (let i = 0; i < a.n(n); i++) { const w = rand(-Math.PI, 0), v = rand(260, 900) * kraft; a.P({ type: "shard", ...welt(s, x + rand(-60, 60), y + rand(-80, 80)), vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 1300, life: rand(0.5, 0.9), size: rand(5, 13), col: ["#fff", "#c3eefb", "#5fc0ee"][i % 3], rot: rand(0, TAU), vr: rand(-12, 12) }); }
}
export const funkeln = (c, l, t, still) => l.forEach(([x, y, r, o]) => { const q = still ? 0.9 : Math.max(0, Math.sin((t * 1.5 + o) * TAU)); if (q > 0.05) shape(c, k => { for (let i = 0; i < 8; i++) { const w = i / 8 * TAU, d = i % 2 ? r * 0.24 * q : r * q; k.lineTo(x + Math.cos(w) * d, y + Math.sin(w) * d); } k.closePath(); }, "#fff", INK, 3); });
/** Klang: Grollen, drei Risse, Klirren */
export const eisTon = ({ osc, noise }, r, knall) => {
  noise(0.4, 0.3, "lowpass", 140, 1, 0, 420); osc("sine", 46, 95, 0.36, 0.3, 0);
  r.forEach((t, i) => { noise(0.05, 0.3, "highpass", 2600 + i * 500, 1, t); osc("square", 1500 + i * 300, 260, 0.05, 0.1, t); });
  noise(0.16, 0.5, "lowpass", 900, 1, knall, 200); noise(0.5, 0.3, "highpass", 4200, 1, knall, 7500);
  [2093, 2637, 3136, 3951, 4699].forEach((f, i) => osc("sine", f, f * 0.98, 0.32, 0.07, knall + 0.03 + i * 0.045));
};
