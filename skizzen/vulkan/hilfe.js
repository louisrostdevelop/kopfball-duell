// Gemeinsame Bausteine der drei Vulkan-Skizzen: Lava, Fontäne, Qualm, Brocken
import { G, INK, TAU, at, blit, clamp, ell, eo, glut, layer, rng, shape, smooth, strich } from "../kit.js";
/** Lava in drei Tönen, dunkel nach hell (links orange, rechts blau) */
export const lava = glut;
/** Welt-x eines Spielers in Feld-Koordinaten */
export const feldx = (s, wx, GOAL_W, W) => (wx - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
/** Lavafontäne: gebogene Strahlen mit dicken Tropfen; l: [{ x Weite, h Höhe, e Endhöhe, w Breite }], k 0..1 wächst */
export function fontaene(c, l, k, t, farben) {
  if (k < 0.05) return;
  const pfad = (kw, q0) => {
    c.beginPath();
    l.forEach((f, i) => {
      const kk = k * q0, wa = Math.sin(t * 8 + i * 2) * 5, N = 9, li = [], re = [], w = f.w * kw;
      const X = q => f.x * q ** 1.25 * k + wa * q, Y = q => -(4 * f.h - f.e) * q * kk + (4 * f.h - 2 * f.e) * q * q * kk;
      for (let n = 0; n <= N; n++) {
        const q = n / N, dx = X(q + 0.02) - X(q), dy = Y(q + 0.02) - Y(q), d = Math.hypot(dx, dy) || 1, b = w * (1 - 0.62 * q);
        li.push([X(q) + dy / d * b, Y(q) - dx / d * b]); re.push([X(q) - dy / d * b, Y(q) + dx / d * b]);
      }
      li.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); re.reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
      const r = f.w * 0.72 * (0.35 + 0.65 * kw); c.moveTo(X(1) + r, Y(1)); c.arc(X(1), Y(1), r * kw ** 0.4, 0, TAU);
    });
  };
  pfad(1, 1); strich(c, 12, INK);
  [[1, 1], [0.62, 0.97], [0.28, 0.9]].forEach(([kw, kh], n) => { pfad(kw, kh); c.fillStyle = farben[n]; c.fill("nonzero"); });
}
/** Dicke Qualmwolke (einmal gemalt) */
export function qualm(c, x, y, r, dunkel = true) {
  if (r < 3) return;
  const l = layer("vk-qualm" + dunkel, -120, -110, 120, 100, q => {
    const b = [[-58, 14, 42], [-26, -34, 48], [32, -38, 46], [64, 12, 42], [6, 30, 54]], [d, m, h] = dunkel ? ["#453a5c", "#65557f", "#8b7aa8"] : ["#b9c4dc", "#e4eaf6", "#ffffff"];
    for (const [a, o, z] of b) shape(q, ell(a, o, z), d, INK, 14);
    q.fillStyle = d; for (const [a, o, z] of b) { q.beginPath(); q.arc(a, o, z, 0, TAU); q.fill(); }
    q.fillStyle = m; for (const [a, o, z] of b) { q.beginPath(); q.arc(a - 5, o - 8, z * 0.82, 0, TAU); q.fill(); }
    q.fillStyle = h; for (const [a, o, z] of b.slice(0, 3)) { q.beginPath(); q.arc(a - 10, o - 15, z * 0.42, 0, TAU); q.fill(); }
  });
  at(c, x, y, 0, r / 100, () => blit(c, l));
}
/** Glühende Brocken auf Wurfbahnen, aus der Zeit gerechnet */
export function brocken(c, s, a, x0, y0, t0, n, farben, kraft = 1) {
  const k = s.t - t0; if (k <= 0) return;
  const m = layer("vk-brocken" + farben[0], -24, -24, 24, 24, q => { shape(q, u => { u.moveTo(-17, -6); u.lineTo(-4, -18); u.lineTo(14, -12); u.lineTo(18, 6); u.lineTo(3, 17); u.lineTo(-14, 12); u.closePath(); }, "#4a3b58", INK, 5); shape(q, u => { u.moveTo(-12, -5); u.lineTo(-3, -14); u.lineTo(10, -9); u.lineTo(0, -2); u.closePath(); }, farben[1], null); });
  const r = rng(23);
  for (let i = 0; i < a.n(n); i++) {
    const vx = (i % 2 ? 1 : -1) * r(260, 780) * kraft, vy = r(-330, -60) * kraft, g = r(0.7, 1.5), v = r(-9, 9), y = y0 + vy * k + 900 * k * k; if (y > 20) continue;
    at(c, x0 + vx * k, y, v * k, g * Math.min(1, k * 8), () => blit(c, m));
  }
}
/** Aufgeworfene Grassoden am Fuß */
export function soden(c, b, k = 1) {
  blit(c, layer("vk-soden" + b, -b - 60, -50, b + 60, 22, q => {
    const r = rng(b); for (let x = -b - 20; x <= b + 21; x += 34) { const h = r(16, 36), d = r(-9, 9); shape(q, u => { u.moveTo(x - 24, 12); u.lineTo(x - 17 + d, -h * 0.6); u.lineTo(x - 3 + d, -h); u.lineTo(x + 17 + d, -h * 0.5); u.lineTo(x + 25, 12); u.closePath(); }, "#6b4630", INK, 5); shape(q, u => { u.moveTo(x - 19 + d, -h * 0.5); u.lineTo(x - 3 + d, -h - 5); u.lineTo(x + 19 + d, -h * 0.42); u.lineTo(x + 8 + d, -h * 0.3); u.lineTo(x - 2 + d, -h * 0.55); u.closePath(); }, "#45c85f", INK, 4); }
  }));
}
export { G, clamp, eo, smooth };
