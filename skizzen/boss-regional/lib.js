import { drawHead, drawBall } from "/js/ui/render/art.js";
import { drawStdShoe } from "/js/ui/render/shoes.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { box, clamp, ell, glow, inside, lin, linX, poly, rng, shape, star } from "/js/ui/render/layers.js";
export { drawHead, drawBall, INK, TAU, shade, box, clamp, ell, glow, inside, lin, linX, poly, rng, shape, star };
export const W = 1763, G = 640, FT = 330, M = W / 2, VY = G - (G - FT) / 0.18, TEAM = ["#ff6b1a", "#22d3ee"];
export const far = (x, y) => [M + (x - M) * 0.82, VY + (y - VY) * 0.82];
export const at = (x, k) => [M + (x - M) * (1 - 0.18 * k), G - (G - FT) * k];   // k 0 vorn, 1 hinten
export async function start(s, cx, bot) {
  for (const [n, f, w] of [["Lilita One", "lilita", "400"], ["Nunito", "nunito-900", "900"], ["Nunito", "nunito-800", "800"]]) { const ff = new FontFace(n, `url(/fonts/${f}.woff2)`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720; document.body.style.margin = 0; document.body.append(cv);
  const c = cv.getContext("2d"); c.lineJoin = c.lineCap = "round"; const x0 = cx - 640 / s, y0 = bot - 720 / s;
  c.setTransform(s, 0, 0, s, -x0 * s, -y0 * s); return { c, s, R: { x0, x1: x0 + 1280 / s, y0, y1: bot } };
}
export function lines(c, col, lw = 5) {
  c.strokeStyle = col; c.lineWidth = lw; const L = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
  L(at(M, 0), at(M, 1)); L(at(0, 0.98), at(W, 0.98)); L(at(0, 0.02), at(W, 0.02));
  c.beginPath(); c.ellipse(M, G - 155, 190, 84, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(M, G - 155, 9, 5, 0, 0, TAU); c.fillStyle = col; c.fill();
  for (const d of [1, -1]) { const x = v => d > 0 ? v : W - v; c.beginPath(); c.moveTo(...at(x(112), 0.85)); c.lineTo(...at(x(330), 0.85)); c.lineTo(...at(x(330), 0.15)); c.lineTo(...at(x(112), 0.15)); c.stroke(); }
}
function tube(c, a, b, w, dim = 0) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, o = w * .22;
  const l = (k) => { c.beginPath(); c.moveTo(a[0] + nx * k, a[1] + ny * k); c.lineTo(b[0] + nx * k, b[1] + ny * k); c.stroke(); };
  c.strokeStyle = INK; c.lineWidth = w + 5; l(0); c.strokeStyle = shade("#e8eef8", -dim); c.lineWidth = w; l(0);
  c.strokeStyle = "#fff"; c.lineWidth = w * .28; l(o);
}
function net(c, A, B, C, E, n, al) {
  c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = 1.6; const m = n * 2;
  for (const dir of [1, -1]) { c.beginPath(); for (let k = -m; k <= m; k++) { let on = 0; for (let i = 0; i <= 14; i++) { const v = i / 14, u = k / m + dir * v * n / m * 1.6; if (u < 0 || u > 1) { on = 0; continue; }
    const tx = A[0] + (B[0] - A[0]) * u, ty = A[1] + (B[1] - A[1]) * u, bx = E[0] + (C[0] - E[0]) * u, by = E[1] + (C[1] - E[1]) * u, x = tx + (bx - tx) * v, y = ty + (by - ty) * v; on ? c.lineTo(x, y) : c.moveTo(x, y); on = 1; } } c.stroke(); }
}
const geo = i => { const gl = i ? W - 112 : 112, xb = i ? W - 8 : 8, by = 414; return { gl, xb, by, a: far(gl, by), b: far(gl, G), d: far(xb, by), e: far(xb, G) }; };
export function goalBack(c, i) { const { gl, xb, by, a, b, d, e } = geo(i);
  shape(c, poly([[gl, G], [xb, G], e, b]), "rgba(0,0,20,.3)", null); shape(c, poly([a, d, e, b]), "rgba(0,0,20,.25)", null);
  net(c, [xb, by], d, e, [xb, G], 3, .4); net(c, a, d, e, b, 6, .45); net(c, [gl, by], [xb, by], d, a, 6, .35);
  tube(c, b, a, 8, .12); tube(c, a, d, 7, .12); tube(c, d, e, 5, .14); tube(c, e, b, 5, .16); tube(c, [xb, G], e, 5, .16); tube(c, [xb, by], d, 5, .14); }
export function goalFront(c, i) { const { gl, xb, by, a } = geo(i); net(c, [gl, by], [xb, by], [xb, G], [gl, G], 6, .3);
  tube(c, a, [gl, by], 11, .04); tube(c, [xb, by], [xb, G], 6, .08); tube(c, [gl, by], [xb, by], 8); tube(c, [gl, G], [gl, by], 13); }
/** o: dir, mood, look, rot, foot (Winkel des Fußes 0 = unten, 90 = vorn), sq, hat(c,r) im Kopfraum (0,0 = Kopfmitte, dir nach rechts), under(c,r) */
export function player(c, ch, i, x, y, r, o = {}) {
  const dir = o.dir ?? (i ? -1 : 1), rot = o.rot || 0;
  if (!o.noShadow) { const k = clamp(1 - (G - y - 71) / 420, .3, 1); c.fillStyle = `rgba(0,0,20,${.36 * k})`; c.beginPath(); c.ellipse(x, G + 3, r * k, 10 * k, 0, 0, TAU); c.fill(); c.strokeStyle = TEAM[i]; c.lineWidth = 4; c.globalAlpha = .8 * k; c.beginPath(); c.ellipse(x, G + 3, r * 1.08, 12, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(o.sx || 1, o.sy || 1);
  if (o.under) { c.save(); c.scale(dir, 1); o.under(c, r); c.restore(); }
  drawHead(c, ch, 0, 0, r, { dir, look: o.look, mood: o.mood || "", t: 1.2 });
  if (o.hat) { c.save(); c.scale(dir, 1); o.hat(c, r); c.restore(); }
  const f = (o.foot || 0) * Math.PI / 180, sr = r * .37;
  if (!o.noShoe) drawStdShoe(c, dir * Math.sin(f) * r * 1.2, Math.cos(f) * r * 1.2, sr, dir, TEAM[i], -dir * f * .55);
  c.restore();
}
export function text(c, s, x, y, size, col = "#fff", o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.font = `${size}px "Lilita One"`; c.textAlign = o.al || "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = size * .24; c.strokeStyle = INK; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
export function hud(c, names, chs, score, meter, sub, col) {
  c.save(); c.setTransform(1, 0, 0, 1, 640, 10); const w = 500, h = 50;
  shape(c, box(-w / 2 + 3, 5, w, h, 15), "rgba(0,0,0,.35)", null); shape(c, box(-w / 2, 0, w, h, 15), "rgba(8,14,40,.93)", null);
  inside(c, box(-w / 2, 0, w, h, 15), () => { for (const i of [0, 1]) { const d = i ? 1 : -1; c.fillStyle = TEAM[i]; c.fillRect(i ? w / 2 - 7 : -w / 2, 0, 7, h); } });
  for (const i of [0, 1]) { const d = i ? 1 : -1; drawHead(c, chs[i], d * (w / 2 - 35), 27, 17, { dir: -d, t: 1 });
    c.font = "900 15px Nunito"; c.fillStyle = "#fff"; c.textAlign = i ? "right" : "left"; c.textBaseline = "middle"; c.fillText(names[i], d * (w / 2 - 62), 17);
    const x = i ? w / 2 - 62 - 118 : -w / 2 + 62; shape(c, box(x, 31, 118, 8, 4), "rgba(255,255,255,.15)", null); const fw = 118 * meter[i]; shape(c, box(i ? x + 118 - fw : x, 31, fw, 8, 4), TEAM[i], null); }
  text(c, score, 0, 26, 32); if (sub) { c.font = "900 14px Nunito"; const tw = c.measureText(sub).width + 34; shape(c, box(-tw / 2, 55, tw, 24, 12), col, INK, 3); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sub, 0, 68); }
  c.restore();
}
/** Hufeisenmagnet, Öffnung nach unten, Mitte des Bogens (0,0) */
export function magnet(c, w, h, col = "#e8323f", lw = 7) {
  const t = w * .3, a = w / 2, y0 = 0, p = q => { q.moveTo(-a, h); q.lineTo(-a, y0); q.arc(0, y0, a, Math.PI, 0); q.lineTo(a, h); q.lineTo(a - t, h); q.lineTo(a - t, y0); q.arc(0, y0, a - t, 0, Math.PI, true); q.lineTo(-a + t, h); q.closePath(); };
  shape(c, p, linX(c, -a, a, [[0, shade(col, .18)], [.5, col], [1, shade(col, -.28)]]), INK, lw);
  inside(c, p, () => { c.fillStyle = "#eef2fa"; c.fillRect(-a, h - t * .95, w, t); c.fillStyle = "rgba(20,30,70,.18)"; c.fillRect(a - t * .4, h - t * .95, t * .4, t); c.fillRect(-a + t * .6, h - t * .95, t * .4, t); c.fillStyle = INK; c.fillRect(-a, h - t * .95 - lw * .4, w, lw * .8);
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = t * .17; c.beginPath(); c.arc(0, y0, a - t * .3, Math.PI * 1.08, Math.PI * 1.45); c.stroke(); });
  shape(c, p, null, INK, lw);
}
export function vig(c, a = .4, rgb = "10,8,40") { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(640, 380, 380, 640, 380, 800); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`); c.fillStyle = g; c.fillRect(0, 0, 1280, 720); c.restore(); }
export function trail(c, pts, r, rgb) { // spitz zulaufend, an einem Stück
  const n = pts.length - 1, L = [], Q = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = r * i / n, nx = -(b[1] - a[1]) / l * q, ny = (b[0] - a[0]) / l * q; L.push([x + nx, y + ny]); Q.unshift([x - nx, y - ny]); });
  const g = c.createLinearGradient(...pts[0], ...pts[n]); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},.75)`); shape(c, poly([...L, ...Q]), g, null); }
export function impact(c, x, y, r, n = 9, col = "#fff", a0 = .2, span = TAU) { c.strokeStyle = INK; for (const [lw, cl] of [[13, INK], [7, col]]) { c.lineWidth = lw; c.strokeStyle = cl; for (let i = 0; i < n; i++) { const a = i / n * span + a0; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45); c.stroke(); } } }
