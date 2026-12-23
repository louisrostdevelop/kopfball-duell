export { drawHead, drawBall, drawShoe } from "/js/ui/render/art.js";
import { drawHead, drawBall, drawShoe } from "/js/ui/render/art.js";
export * from "/js/ui/render/layers.js";
import { shape, box, ell } from "/js/ui/render/layers.js";
export const INK = "#14122e", TAU = Math.PI * 2;
export async function start() {
  const s = document.createElement("style"); s.textContent = '@font-face{font-family:L;src:url(/fonts/lilita.woff2)}body{margin:0}'; document.head.append(s);
  await document.fonts.load("40px L"); const cv = document.querySelector("canvas"), c = cv.getContext("2d"); c.lineJoin = c.lineCap = "round"; return c;
}
export function txt(c, s, x, y, size, col = "#fff", al = "center", lw = 7, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = size + "px L"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round";
  if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore();
}
export function spieler(c, ch, x, y, r, bx, by, o = {}) { // Schuh unter dem Kopf, Blick zum Ball
  drawShoe(c, x + (o.sx ?? 0), y + r * 1.22, 21, o.dir || 1, o.shoe || "#ff5a3c", o.rot || 0);
  drawHead(c, ch, x, y, r, { dir: o.dir || 1, t: 1, mood: o.mood ?? "", look: Math.atan2(by - y, bx - x) });
}
/** Schweif: Punkte [x,y], Breite wächst zum Ball */
export function schweif(c, pts, rgb, w = 22) {
  for (let i = 1; i < pts.length; i++) { const k = i / pts.length; c.strokeStyle = `rgba(${rgb},${0.9 * k})`; c.lineWidth = 4 + w * k; c.lineCap = "butt"; c.beginPath(); c.moveTo(...pts[i - 1]); c.lineTo(...pts[i]); c.stroke(); } c.lineCap = "round";
}
export const bez = (a, b, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]; });
export function funke(c, x, y, r, col = "#fff") { c.beginPath(); c.moveTo(x, y - r); for (const [a, b] of [[r, 0], [0, r], [-r, 0], [0, -r]]) c.quadraticCurveTo(x, y, x + a, y + b); c.fillStyle = col; c.fill(); }
export function platte(c, x, y, w, h, col = "rgba(20,18,46,.82)") { shape(c, box(x, y, w, h, h / 2), col, "#fff", 3); }
