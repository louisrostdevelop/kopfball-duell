export { drawHead, drawBall, drawWornShoe } from "/js/ui/render/art.js";
export { shape, box, ell, poly, star, inside, glow, lin, linX, rng } from "/js/ui/render/layers.js";
export { INK, TAU, shade } from "/js/ui/render/paint.js";
import { drawHead, drawWornShoe } from "/js/ui/render/art.js";
import { rng } from "/js/ui/render/layers.js";
export const OR = "#ff6b1a", CY = "#22d3ee", F = "'Lilita One'";
export async function start() {
  const f = new FontFace("Lilita One", "url(/fonts/lilita.woff2)"); await f.load(); document.fonts.add(f);
  document.body.style.margin = 0; const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720; cv.style.display = "block"; document.body.append(cv);
  const c = cv.getContext("2d"); c.lineJoin = c.lineCap = "round"; return c;
}
export function txt(c, s, x, y, size, fill = "#fff", line = "#0a1230", lw = size * 0.2, rot = 0, al = "center") {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px 'Lilita One'`; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round";
  if (line) { c.strokeStyle = line; c.lineWidth = lw; c.strokeText(s, 0, 0); } c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}
export function player(c, id, x, y, r, dir, col, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); drawHead(c, id, 0, 0, r, { dir, t: 0, ...o });
  drawWornShoe(c, null, dir * r * 0.15 + (o.sx || 0), r * 1.02 + (o.sy || 0), r * 0.46, dir, col, o.srot || 0, 0); c.restore();
}
export function chalk(c, pts, w, col, seed = 5, a = 0.9) {
  const r = rng(seed * 7919 + 3); c.save(); c.fillStyle = col;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (let k = 0; k < L * w * 0.42; k++) { const u = r(), v = r(-1, 1), e = 1 - Math.abs(v) ** 3; c.globalAlpha = a * e * r(0.45, 1); const q = r(0.7, 2.1); c.fillRect(x0 + (x1 - x0) * u + nx * v * w / 2, y0 + (y1 - y0) * u + ny * v * w / 2, q, q); } }
  c.restore();
}
export function tube(c, x1, y1, x2, y2, w, col = "#e8eef8") { c.lineCap = "round"; for (const [s, l, d] of [["#0a1230", w + 4, 0], [col, w, 0], ["#fff", w * 0.28, -w * 0.2]]) { c.strokeStyle = s; c.lineWidth = l; c.beginPath(); c.moveTo(x1 + d, y1 + d); c.lineTo(x2 + d, y2 + d); c.stroke(); } }
export function net(c, A, B, C, D, n, a) { c.save(); c.beginPath(); [A, B, C, D].forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = "rgba(0,0,20,.16)"; c.fill(); c.clip(); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 1.5; const xs = [A, B, C, D].map(p => p[0]), ys = [A, B, C, D].map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); c.beginPath(); for (let x = x0 - (y1 - y0); x < x1; x += n) { c.moveTo(x, y0); c.lineTo(x + y1 - y0, y1); c.moveTo(x, y1); c.lineTo(x + y1 - y0, y0); } c.stroke(); c.restore(); }
