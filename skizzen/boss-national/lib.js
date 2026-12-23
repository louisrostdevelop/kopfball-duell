import { drawHead, drawBall, drawWornShoe } from "/js/ui/render/art.js";
import { shade, INK, TAU } from "/js/ui/render/paint.js";
import * as L from "/js/ui/render/layers.js";
export * from "/js/ui/render/layers.js";
export { drawHead, drawBall, shade, INK, TAU };
export const G = 640, FT = 408, GW = 92, BY = 412;
export const TEAM = ["#ff6b1a", "#22d3ee"];
export async function start(draw) {
  const f = new FontFace("Lilita One", "url(/fonts/lilita.woff2)"); await f.load(); document.fonts.add(f);
  const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720; cv.style.display = "block"; document.body.style.margin = 0; document.body.append(cv);
  const c = cv.getContext("2d"); c.lineJoin = c.lineCap = "round";
  try { draw(c); } catch (e) { console.error(e.stack); }
  window.fertig = true;
}
export const K = y => 1 - 0.2 * (G - y) / (G - FT);
export const at = (x, y) => 640 + (x - 640) * K(y);
export function pitch(c, a, b, line, front, lip) {
  const y0 = FT;
  L.inside(c, L.poly([[-10, y0], [1290, y0], [1290, G], [-10, G]]), () => {
    for (let i = -3; i < 13; i++) { const x0 = i * 128, x1 = x0 + 128; c.fillStyle = i % 2 ? a : b; c.beginPath(); L.poly([[at(x0, y0), y0], [at(x1, y0), y0], [x1, G], [x0, G]])(c); c.fill(); }
    c.fillStyle = L.lin(c, y0, G, [[0, "rgba(0,0,40,.28)"], [0.35, "rgba(0,0,40,0)"], [1, "rgba(255,255,255,.08)"]]); c.fillRect(0, y0, 1280, G - y0);
    c.strokeStyle = line; c.lineWidth = 5; c.beginPath(); c.moveTo(at(640, y0), y0); c.lineTo(640, G); c.stroke();
    c.beginPath(); c.ellipse(640, 520, 150, 46, 0, 0, TAU); c.stroke();
    for (const s of [0, 1]) { const g = x => s ? 1280 - x : x; c.beginPath(); c.moveTo(at(g(0), 455), 455); c.lineTo(at(g(230), 455), 455); c.lineTo(at(g(250), 600), 600); c.lineTo(at(g(0), 600), 600); c.stroke(); }
  });
  c.strokeStyle = line; c.lineWidth = 4; c.beginPath(); c.moveTo(0, y0 + 2); c.lineTo(1280, y0 + 2); c.stroke();
  c.fillStyle = L.lin(c, G, 720, [[0, front], [1, lip]]); c.fillRect(0, G, 1280, 80); c.fillStyle = INK; c.fillRect(0, G, 1280, 5);
}
function tube(c, x0, y0, x1, y1, w, col = "#fff") { c.lineCap = "round"; for (const [k, s] of [[w + 6, INK], [w, col]]) { c.lineWidth = k; c.strokeStyle = s; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } }
export function goal(c, side, front, col = "#fff", bulge = 0) {
  c.save(); if (side) { c.translate(1280, 0); c.scale(-1, 1); }
  const fy = y => y - 62, fx = x => x + 46;
  const net = (p, q, r, s, n) => { c.lineWidth = 1.6; c.strokeStyle = "rgba(255,255,255,.6)"; const m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; for (let i = 0; i <= n; i++) { const k = i / n; for (const [u, v] of [[m(p, q, k), m(s, r, k)], [m(p, s, k), m(q, r, k)]]) { c.beginPath(); c.moveTo(...u); c.lineTo(...v); c.stroke(); } } };
  if (!front) {
    c.fillStyle = "rgba(0,0,30,.3)"; c.beginPath(); L.poly([[fx(GW), fy(BY)], [fx(4), fy(BY)], [fx(4), fy(G)], [fx(GW), fy(G)]])(c); c.fill();
    net([fx(GW), fy(BY)], [fx(4), fy(BY)], [fx(4), fy(G)], [fx(GW), fy(G)], 8); net([GW, BY], [4, BY], [fx(4), fy(BY)], [fx(GW), fy(BY)], 6);
    tube(c, fx(GW), fy(G), fx(GW), fy(BY), 7, col); tube(c, fx(GW), fy(BY), fx(4), fy(BY), 5, col);
  } else {
    net([GW, BY], [4, BY], [4, G], [GW, G], 7); tube(c, GW, BY, fx(GW), fy(BY), 8, col); tube(c, 4, BY, GW, BY, 9, col); tube(c, GW, BY, GW, G, 10, col);
  }
  c.restore();
}
/** Spieler: Kopfmitte x,y; ang: Schuhwinkel (0 unten, 1.6 vorn) */
export function player(c, id, x, y, r, side, o = {}) {
  const dir = o.dir ?? (side ? -1 : 1), s = Math.min(1, 1 - (G - y - r) / 620);
  c.fillStyle = `rgba(0,0,25,${0.38 * s})`; c.beginPath(); c.ellipse(x, G - 4, r * 1.05 * s, 11 * s, 0, 0, TAU); c.fill();
  c.lineWidth = 4; c.strokeStyle = TEAM[side]; c.beginPath(); c.ellipse(x, G - 4, r * 1.15, 13, 0, 0, TAU); c.stroke();
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.translate(-x, -y);
  const a = o.ang || 0, q = r * 1.2;
  drawWornShoe(c, undefined, x + dir * Math.sin(a) * q - dir * r * 0.12, y + Math.cos(a) * q, r * 0.4, dir, TEAM[side], -dir * a * 0.6, 0);
  drawHead(c, id, x, y, r, { dir, t: 0.2, ...o });
  c.restore();
}
export function txt(c, s, x, y, size, fill = "#fff", lw = 8, rot = 0, line = INK) {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px "Lilita One"`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  if (lw) { c.lineWidth = lw; c.strokeStyle = line; c.strokeText(s, 0, 0); } c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}
/** Schweif: Band entlang einer Bézier-Kurve; w(k) halbe Breite */
export function band(c, P, w, fill, lw = 0, n = 70, wob = () => 0) {
  const pt = k => { const u = 1 - k; return [0, 1].map(i => u ** 3 * P[0][i] + 3 * u * u * k * P[1][i] + 3 * u * k * k * P[2][i] + k ** 3 * P[3][i]); };
  const A = [], B = [];
  for (let i = 0; i <= n; i++) { const k = i / n, p = pt(k), q = pt(Math.min(1, k + 0.01)), o = pt(Math.max(0, k - 0.01)), d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, nx = -(q[1] - o[1]) / d, ny = (q[0] - o[0]) / d, h = w(k); A.push([p[0] + nx * (h + wob(i, 0)), p[1] + ny * (h + wob(i, 0))]); B.unshift([p[0] - nx * (h + wob(i, 1)), p[1] - ny * (h + wob(i, 1))]); }
  L.shape(c, L.poly([...A, ...B]), fill, lw ? INK : null, lw);
}
/** Wolke/Schaum aus Kreisen mit gemeinsamer Kontur */
export function foam(c, pts, col = "#fff", sh = "#cfeaff", lw = 5) {
  c.fillStyle = INK; for (const [x, y, r] of pts) { c.beginPath(); c.arc(x, y, r + lw, 0, TAU); c.fill(); }
  c.fillStyle = sh; for (const [x, y, r] of pts) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.fillStyle = col; for (const [x, y, r] of pts) { c.beginPath(); c.arc(x - r * 0.1, y - r * 0.16, r * 0.84, 0, TAU); c.fill(); }
}
// --- Ergänzungen Boss Bolt ---
export function hud(c, a, b, sa, sb, time, warm = "#ffe14d") {
  L.shape(c, L.box(350, 14, 580, 62, 16), "#171433", INK, 5);
  c.fillStyle = TEAM[0]; L.inside(c, L.box(353, 17, 574, 56, 14), () => { c.fillRect(350, 14, 9, 62); c.fillStyle = TEAM[1]; c.fillRect(921, 14, 9, 62); });
  drawHead(c, a, 396, 46, 21, { dir: 1, t: 0 }); drawHead(c, b, 884, 48, 21, { dir: -1, t: 0, mood: "angry" });
  txt(c, "DU", 446, 34, 20, "#fff", 0); txt(c, "BOLT", 828, 34, 20, "#fff", 0);
  for (const [x, col, k] of [[428, TEAM[0], 0.7], [738, warm, 0.45]]) { L.shape(c, L.box(x, 50, 114, 12, 6), "#2c2856", null); L.shape(c, L.box(x, 50, 114 * k, 12, 6), col, null); }
  txt(c, sa, 594, 40, 40, TEAM[0], 0); txt(c, sb, 686, 40, 40, TEAM[1], 0); txt(c, time, 640, 60, 19, "#fff", 0); txt(c, "-", 640, 36, 26, "#8f8ac0", 0);
}
export const zack = (x, y, s, rot = 0) => c => { const P = [[-0.1, -1], [0.55, -1], [0.18, -0.25], [0.6, -0.25], [-0.35, 1], [-0.05, 0.12], [-0.5, 0.12]], q = Math.cos(rot), w = Math.sin(rot); L.poly(P.map(([a, b]) => [x + (a * q - b * w) * s, y + (a * w + b * q) * s]))(c); };
export function line(c, pts, w, col, out = 5) { for (const [k, s] of out ? [[w + out * 2, INK], [w, col]] : [[w, col]]) { c.lineWidth = k; c.strokeStyle = s; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); } }
export function bezier(c, d, w, col, out = 5) { const p = new Path2D(d); for (const [k, s] of out ? [[w + out * 2, INK], [w, col]] : [[w, col]]) { c.lineWidth = k; c.strokeStyle = s; c.stroke(p); } }
export function tempo(c, x, y, dir, n = 5, len = 120, col = "rgba(255,255,255,.75)", dy = 18) { for (let i = 0; i < n; i++) { const o = (i * 37) % 50, l = len * (0.6 + ((i * 53) % 40) / 80); c.strokeStyle = col; c.lineWidth = 5 - (i % 2) * 2; c.beginPath(); c.moveTo(x - dir * o, y + i * dy); c.lineTo(x - dir * (o + l), y + i * dy); c.stroke(); } }
