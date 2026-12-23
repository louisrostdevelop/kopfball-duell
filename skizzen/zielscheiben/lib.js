import { drawHead, drawBall, drawWornShoe } from "/js/ui/render/art.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { box, ell, glow, inside, lin, linX, poly, rng, shape, star } from "/js/ui/render/layers.js";
export { drawHead, drawBall, INK, TAU, shade, box, ell, glow, inside, lin, linX, poly, rng, shape, star };
export async function start() { const f = new FontFace("Lilita One", "url(/fonts/lilita.woff2)"); await f.load(); document.fonts.add(f); const c = document.querySelector("canvas").getContext("2d"); c.lineJoin = c.lineCap = "round"; return c; }
export function txt(c, s, x, y, size, fill = "#fff", o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.font = `${size}px 'Lilita One'`; c.textAlign = o.al || "center"; c.textBaseline = "middle"; c.lineJoin = "round"; if (o.lw !== 0) { c.lineWidth = o.lw || size * 0.22; c.strokeStyle = o.line || INK; c.strokeText(s, 0, size * 0.04); } c.fillStyle = fill; c.fillText(s, 0, size * 0.04); c.restore(); }
export function player(c, id, x, y, o = {}) { // y = Kopfmitte
  const kick = o.kick || 0, a = Math.PI / 2 - kick * 1.5 * (o.dir || 1), d = o.dir || 1, sx = x + Math.cos(a) * 66, sy = y + Math.sin(a) * 66;
  c.fillStyle = "rgba(8,6,30,.35)"; c.beginPath(); c.ellipse(x, 650, 56 - (572 - y) * 0.08, 11, 0, 0, TAU); c.fill();
  c.save(); if (o.rot) { c.translate(x, y); c.rotate(o.rot); c.translate(-x, -y); }
  drawWornShoe(c, "", sx, sy, 20, d, o.team || "#2f8bff", -kick * 0.9 * d, 0); drawHead(c, id, x, y, 54, { dir: d, t: 0, look: o.look ?? -0.6, mood: o.mood }); c.restore();
}
/** Flugspur: pts von alt nach neu, als sich verjüngendes Band */
export function trail(c, pts, w, col) { const n = pts.length - 1, L = [], R = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = w / 2 * (0.08 + 0.92 * i / n); L.push([x - dy / d * h, y + dx / d * h]); R.unshift([x + dy / d * h, y - dx / d * h]); });
  const g = c.createLinearGradient(...pts[0], ...pts[n]); g.addColorStop(0, `rgba(${col},.1)`); g.addColorStop(1, `rgba(${col},.95)`); c.fillStyle = g; c.beginPath(); poly([...L, ...R])(c); c.fill(); }
export const quad = (a, b, d, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]; });
/** Zielscheibe; cols von außen nach innen */
export function disc(c, x, y, r, cols, lw = 5) { shape(c, ell(x, y, r), cols[0], INK, lw); cols.slice(1).forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.arc(x, y, (r - lw / 2) * (1 - (i + 1) / cols.length), 0, TAU); c.fill(); }); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = r * 0.09; c.beginPath(); c.arc(x, y, r * 0.8, -2.7, -1.9); c.stroke(); }
export function hud(c, { time, pts, rek, serie, col = "#ffd02b", k = 0.7, bg = "rgba(18,14,52,.78)" }) {
  shape(c, box(20, 20, 130, 52, 26), bg, INK, 4); c.fillStyle = "#fff"; c.beginPath(); c.arc(50, 46, 14, 0, TAU); c.fill(); c.fillStyle = "#ff3b57"; c.beginPath(); c.moveTo(50, 46); c.arc(50, 46, 11, -TAU / 4, TAU * 0.02); c.fill(); txt(c, time, 104, 46, 30);
  shape(c, box(160, 20, 196, 52, 26), bg, INK, 4); txt(c, pts, 258, 46, 34, col);
  txt(c, rek, 258, 88, 17, "#fff", { lw: 5 });
  shape(c, box(1002, 20, 254, 52, 26), bg, INK, 4); txt(c, serie, 1050, 46, 36, col);
  shape(c, box(1092, 36, 146, 20, 10), "#0d0a2c", null); inside(c, box(1092, 36, 146, 20, 10), () => { c.fillStyle = col; c.fillRect(1092, 36, 146 * k, 20); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(1092, 38, 146 * k, 6); });
}
export function burst(c, x, y, r0, r1, n, col, lw = 6) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2, q = i % 2 ? r1 : r0 + (r1 - r0) * 0.6; c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); }
export function note(c, x, y, s, col, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const p = q => { q.ellipse(-10, 14, 9, 7, -0.3, 0, TAU); q.moveTo(24, 8); q.ellipse(15, 8, 9, 7, -0.3, 0, TAU); }; const st = q => { q.moveTo(-2, 12); q.lineTo(-2, -18); q.lineTo(23, -24); q.lineTo(23, 6); }; c.lineWidth = 12; c.strokeStyle = INK; c.beginPath(); st(c); c.stroke(); c.beginPath(); p(c); c.lineWidth = 7; c.stroke(); c.beginPath(); p(c); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = col; c.beginPath(); st(c); c.stroke(); c.restore(); }
