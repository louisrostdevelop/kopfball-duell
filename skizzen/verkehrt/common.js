import { drawHead, drawBall, drawWornShoe } from "/js/ui/render/art.js";
import { lin, linX, glow, shape, box, ell, poly, star, inside, rng } from "/js/ui/render/layers.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
export { drawHead, drawBall, lin, linX, glow, shape, box, ell, poly, star, inside, rng, INK, TAU, shade };
export const TEAM = ["#ff4b5c", "#3d8bff"];
export async function start(draw) {
  const f = new FontFace("Lilita One", "url(/fonts/lilita.woff2)"); await f.load(); document.fonts.add(f);
  const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720; document.body.style.margin = 0; document.body.append(cv);
  const c = cv.getContext("2d"); c.lineJoin = c.lineCap = "round"; draw(c); window.fertig = true;
}
/** Spieler: x, y = Kopfmitte. rot dreht alles um die Kopfmitte, leg = Schwung 0..1 */
export function player(c, id, i, x, y, r, o = {}) {
  const dir = o.dir || 1; c.save(); c.translate(x, y); c.rotate(o.rot || 0); if (o.flip) c.scale(1, -1);
  if (o.sq) c.scale(1 / o.sq, o.sq);
  drawHead(c, id, 0, 0, r, { dir, t: 1, look: o.look ?? 0, mood: o.mood || "", effort: o.effort });
  const a = (o.leg || 0) * 1.75, sr = r * 0.37;
  drawWornShoe(c, null, dir * Math.sin(a) * r * 1.12, Math.cos(a) * r * 1.12, sr, dir, TEAM[i], -dir * a * 0.55, 0);
  c.restore();
}
export function shadow(c, x, y, r, col) { c.fillStyle = "rgba(0,0,20,.34)"; c.beginPath(); c.ellipse(x, y, r * 0.95, r * 0.17, 0, 0, TAU); c.fill(); if (col) { c.strokeStyle = col; c.lineWidth = 2.5; c.globalAlpha = 0.8; c.beginPath(); c.ellipse(x, y, r * 1.08, r * 0.21, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
const tube = (c, a, b, w, col = "#eef3fb") => { c.lineCap = "round"; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.strokeStyle = INK; c.lineWidth = w + 4; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const net = (c, A, B, C, D, n, m, al, col = "255,255,255") => { c.strokeStyle = `rgba(${col},${al})`; c.lineWidth = 1.6; const l = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]; c.beginPath(); for (let i = 0; i <= n; i++) { c.moveTo(...l(A, B, i / n)); c.lineTo(...l(D, C, i / n)); } for (let i = 0; i <= m; i++) { c.moveTo(...l(A, D, i / m)); c.lineTo(...l(B, C, i / m)); } c.stroke(); };
/** Tor: side 0 links, 1 rechts; g Boden, h Höhe, w Tiefe; part 0 hinten, 1 vorne */
export function goal(c, side, g, h, w, part, o = {}) {
  const d = side ? -1 : 1, X = side ? 1280 : 0, gl = X + d * w, xb = X + d * 6, dx = o.dx ?? 34, dy = o.dy ?? 52, col = o.col || "#eef3fb", F = (x, y) => [x + d * dx, y - dy], t = g - h;
  if (!part) {
    c.fillStyle = "rgba(0,0,30,.26)"; c.beginPath(); for (const p of [F(gl, t), F(xb, t), F(xb, g), F(gl, g)]) c.lineTo(...p); c.fill();
    c.beginPath(); for (const p of [[gl, g], [xb, g], F(xb, g), F(gl, g)]) c.lineTo(...p); c.fill();
    net(c, F(gl, t), F(xb, t), F(xb, g), F(gl, g), 6, 9, 0.5); net(c, [gl, t], [xb, t], F(xb, t), F(gl, t), 6, 3, 0.45);
    tube(c, F(gl, g), F(gl, t), 5, shade("#eef3fb", -0.12)); tube(c, F(gl, t), F(xb, t), 4, shade("#eef3fb", -0.12)); tube(c, F(gl, g), F(xb, g), 3, shade("#eef3fb", -0.16));
  } else {
    net(c, [gl, t], [xb, t], [xb, g], [gl, g], 6, 10, 0.4);
    tube(c, [gl, t], F(gl, t), 6, col); tube(c, [xb, g], [gl, g], 3, col); tube(c, [xb, t], [gl, t], 7, col); tube(c, [gl, t], [gl, g], 8, col);
  }
}
export function text(c, s, x, y, size, fill = "#fff", line = INK, lw = size / 5) { c.font = `${size}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = "round"; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); }
export function cloud(c, x, y, k, fill, sh) { const p = q => { for (const [dx, dy, r] of [[-70, 6, 30], [-30, -14, 42], [24, -22, 50], [74, 2, 34]]) { q.moveTo(x + dx * k + r * k, y + dy * k); q.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } q.rect(x - 70 * k, y, 144 * k, 36 * k); }; c.beginPath(); p(c); c.fillStyle = fill; c.fill(); if (sh) inside(c, p, () => { c.fillStyle = sh; c.fillRect(x - 130 * k, y + 14 * k, 260 * k, 30 * k); }); }
