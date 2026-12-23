// Gemeinsames Gerüst der drei Skizzen: Maße, Tore, Figuren, Anzeige wie im Spiel (render.js)
import { drawHead, drawBall, drawShoe, shade } from "/js/ui/render/art.js";
import { INK, TAU } from "/js/ui/render/paint.js";
import * as L from "/js/ui/render/layers.js";
export { INK, TAU, L, drawHead, drawBall, shade };
export const W = 1763, G = 640, FT = 330, GW = 112, BAR = 414, M = W / 2, P1 = "#ff6b1a", P2 = "#22d3ee";
export async function start() {
  for (const [n, f, w] of [["Lilita One", "lilita", 400], ["Nunito", "nunito-900", 900], ["Nunito", "nunito-800", 800]]) { const x = new FontFace(n, `url(/fonts/${f}.woff2)`, { weight: w }); await x.load(); document.fonts.add(x); }
  const cv = document.querySelector("canvas"), c = cv.getContext("2d"); c.lineCap = c.lineJoin = "round"; return c;
}
export function view(c, s = 1280 / W, gy = 612) { c.setTransform(s, 0, 0, s, 640 - M * s, gy - G * s); }
const VY = G - (G - FT) / 0.18; export const at = (x, y) => M + (x - M) * (y - VY) / (G - VY);
export function lines(c, col) {
  const p = (pts, cl) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](at(x, y), y)); if (cl) c.closePath(); c.stroke(); };
  c.save(); c.strokeStyle = col; c.lineWidth = 3.5;
  p([[GW, 800], [GW, 350], [W - GW, 350], [W - GW, 800]]); p([[M, 800], [M, 350]]);
  p([[GW, 415], [GW + 250, 415], [GW + 250, 800]]); p([[W - GW, 415], [W - GW - 250, 415], [W - GW - 250, 800]]);
  c.beginPath(); c.ellipse(M, 560, 150, 118, 0, 0, TAU); c.stroke(); c.restore();
}
function tube(c, x1, y1, x2, y2, w, dim = 0) {
  c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = w + 3.5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = shade("#e8eef8", -dim); c.lineWidth = w; c.stroke();
}
function net(c, A, B, C, E, n, a, bul = () => 0) {
  c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 1.5; const m = n * 2;
  for (const d of [-1, 1]) { c.beginPath(); for (let k = -m; k <= m; k++) { let on = false; for (let i = 0; i <= 14; i++) { const v = i / 14, u = k / m + d * v * n / m * 1.6; if (u < 0 || u > 1) { on = false; continue; } const tx = A[0] + (B[0] - A[0]) * u, ty = A[1] + (B[1] - A[1]) * u, bx = E[0] + (C[0] - E[0]) * u, by = E[1] + (C[1] - E[1]) * u, y = ty + (by - ty) * v, x = tx + (bx - tx) * v + bul(u, v); on ? c.lineTo(x, y) : c.moveTo(x, y); on = true; } } c.stroke(); }
}
const geo = s => { const K = 1 - 0.18 * 46 / 310, f = (x, y) => [M + (x - M) * K, y - 46], g = s ? W - GW : GW, x = s ? W - 8 : 8; return { g, x, a: f(g, BAR), b: f(g, G), d: f(x, BAR), e: f(x, G) }; };
export function goalBack(c, s) {
  const { g, x, a, b, d, e } = geo(s); c.fillStyle = "rgba(0,0,20,.24)"; c.beginPath(); for (const p of [[g, G], [x, G], e, b]) c.lineTo(...p); c.fill();
  c.fillStyle = "rgba(0,0,30,.24)"; c.beginPath(); for (const p of [a, d, e, b]) c.lineTo(...p); c.fill();
  net(c, [x, BAR], d, e, [x, G], 3, .4); net(c, a, d, e, b, 6, .45); net(c, [g, BAR], [x, BAR], d, a, 6, .35);
  tube(c, ...b, ...a, 7, .12); tube(c, ...a, ...d, 6, .12); tube(c, ...d, ...e, 5, .14); tube(c, ...e, ...b, 4, .16); tube(c, x, G, ...e, 4, .16); tube(c, x, BAR, ...d, 4, .14);
}
export function goalFront(c, s) {
  const { g, x, a } = geo(s); net(c, [g, BAR], [x, BAR], [x, G], [g, G], 6, .3);
  tube(c, g, BAR, ...a, 8, .04); tube(c, x, BAR, x, G, 5, .06); tube(c, g, G, x, G, 4, .08); tube(c, g, BAR, x, BAR, 9); tube(c, g, BAR, g, G, 10);
}
/** p: { ch, x, y (Kopfmitte), i, dir, rot, look, mood, sx, sy, shoe: [dx, dy, Drehung] } */
export function player(c, p) {
  const r = 54, col = p.i ? P2 : P1, foot = p.y + 71, sh = L.clamp(1 - (G - foot) / 420, .25, 1), dir = p.dir ?? (p.i ? -1 : 1);
  c.fillStyle = `rgba(0,0,20,${.32 * sh})`; c.beginPath(); c.ellipse(p.x, G + 3, r * .95 * sh, 9 * sh, 0, 0, TAU); c.fill();
  c.strokeStyle = col; c.globalAlpha = .8 * sh; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, G + 3, r * 1.05, 11, 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0); c.save(); c.scale(p.sx || 1, p.sy || 1);
  drawHead(c, p.ch, 0, 0, r, { dir, look: p.look ?? 0, mood: p.mood, effort: p.effort, t: 1 }); c.restore();
  const [dx, dy, q] = p.shoe || [dir * 6, 56, 0]; drawShoe(c, dx, dy, 21, dir, col, q); c.restore();
}
/** Spiegelung im Eis: gestauchter, blasser Abdruck */
export function mirror(c, y, a, draw, sy = -.55) { c.save(); c.globalAlpha = a; c.translate(0, y); c.scale(1, sy); c.translate(0, -y); draw(); c.restore(); }
export function ballTrail(c, pts, rgb = "255,225,77", w = 46) {
  const q = [], cr = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t), P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 10; k++) q.push([0, 1].map(m => cr(P(i - 1)[m], P(i)[m], P(i + 1)[m], P(i + 2)[m], k / 10))); q.push(pts.at(-1));
  const n = q.length - 1, off = (i, s) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = w / 2 * i / n; return [q[i][0] - s * (b[1] - a[1]) / l * h, q[i][1] + s * (b[0] - a[0]) / l * h]; };
  for (const [z, al] of [[1, .75], [.45, .9]]) { const g = c.createLinearGradient(...q[0], ...q[n]); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, z < 1 ? `rgba(255,255,255,${al})` : `rgba(${rgb},${al})`);
    c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...off(i, z)); for (let i = n; i >= 0; i--) c.lineTo(...off(i, -z)); c.fillStyle = g; c.fill(); }
}
export function text(c, s, x, y, size, fill = "#fff", lw = 8, font = "Lilita One", al = "center") { c.font = `${font === "Nunito" ? "900 " : ""}${size}px "${font}"`; c.textAlign = al; c.textBaseline = "middle"; if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); }
/** Anzeige oben in Bildpunkten; gauge(c) zeichnet das Zeichen des Dreiers darunter */
export function hud(c, o) {
  c.save(); c.setTransform(.8, 0, 0, .8, 640, 8); const p = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
  p(-297, 5, 600, 56, 16, "rgba(0,0,0,.35)"); p(-300, 0, 600, 56, 16, "rgba(8,14,40,.92)");
  [0, 1].forEach(i => { const d = i ? 1 : -1, col = i ? P2 : P1; c.save(); c.beginPath(); c.roundRect(-300, 0, 600, 56, 16); c.clip(); c.fillStyle = col; c.fillRect(i ? 292 : -300, 0, 8, 56); c.restore();
    drawHead(c, o.ch[i], d * 260, 30, 18, { dir: -d, look: i ? Math.PI : 0, t: 1 });
    text(c, o.n[i], d * 224, 19, 18, "#fff", 0, "Nunito", i ? "right" : "left"); p(i ? 74 : -224, 32, 150, 9, 5, "rgba(255,255,255,.14)"); const w = 150 * o.m[i]; p(i ? 224 - w : -224, 32, w, 9, 5, col); });
  p(-70, 4, 140, 48, 12, "rgba(255,255,255,.06)"); text(c, o.s[0], -40, 25, 34, P1, 0); text(c, o.s[1], 40, 25, 34, P2, 0); text(c, "–", 0, 23, 22, "rgba(255,255,255,.35)", 0); text(c, o.t, 0, 44, 15, "rgba(255,255,255,.85)", 0); c.restore();
}
/** Luftband: heller Schweif mit eingerolltem Ende */
export function swirl(c, x, y, len, r, col, lw, up = -1, dir = 1) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x - dir * len, y + up * -6); c.quadraticCurveTo(x - dir * len * .4, y + up * 10, x, y); for (let a = 0; a < 5; a += .2) { const q = r * (1 - a / 6.2); c.lineTo(x + dir * Math.sin(a) * q, y + up * (r - Math.cos(a) * q)); } c.stroke(); }
