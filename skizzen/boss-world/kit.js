import { drawHead, drawBall, drawWornShoe } from "/js/ui/render/art.js";
import { lin, linX, glow, shape, box, ell, poly, star, inside, rng } from "/js/ui/render/layers.js";
import { INK, TAU } from "/js/ui/render/paint.js";
export { drawHead, drawBall, lin, linX, glow, shape, box, ell, poly, star, inside, rng, INK, TAU };
export const G = 640, FT = 330, GW = 112;
export const far = (x, y) => [640 + (x - 640) * 0.82, y - (G - FT) * 0.18 * 0.55];
export const font = s => `${s}px 'Lilita One', Impact, sans-serif`;
export async function start(draw) {
  const f = new FontFace("Lilita One", "url(/fonts/lilita.woff2)"); await f.load(); document.fonts.add(f);
  const n = new FontFace("Nunito", "url(/fonts/nunito-900.woff2)", { weight: "900" }); await n.load(); document.fonts.add(n);
  const c = document.querySelector("canvas").getContext("2d"); c.lineJoin = c.lineCap = "round"; draw(c); window.fertig = true;
}
export function txt(c, s, x, y, size, fill = "#fff", o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); if (o.skew) c.transform(1, 0, o.skew, 1, 0, 0);
  c.font = font(size); c.textAlign = o.al || "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  if (o.weiss) { c.lineWidth = size * 0.34; c.strokeStyle = "#fff"; c.strokeText(s, 0, 0); }
  if (o.lw !== 0) { c.lineWidth = o.lw || size * 0.2; c.strokeStyle = INK; c.strokeText(s, 0, 0); }
  c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}
export function rasen(c, a, b, linie = "rgba(255,255,255,.5)", yT = 470) {
  c.fillStyle = lin(c, yT, 720, [[0, b], [0.7, a], [1, b]]); c.fillRect(0, yT, 1280, 720 - yT);
  const at = (x, y) => 640 + (x - 640) * (1 - 0.3 * (G - y) / (G - yT));
  c.fillStyle = "rgba(255,255,255,.07)";
  for (let i = 0; i < 14; i += 2) { const x0 = -60 + i * 100; c.beginPath(); c.moveTo(at(x0, yT), yT); c.lineTo(at(x0 + 100, yT), yT); c.lineTo(at(x0 + 100, 720), 720); c.lineTo(at(x0, 720), 720); c.fill(); }
  c.strokeStyle = linie; c.lineWidth = 4; c.beginPath(); c.moveTo(at(640, yT + 8), yT + 8); c.lineTo(640, 700); c.stroke();
  c.beginPath(); c.ellipse(640, 575, 150, 50, 0, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(0, yT + 8); c.lineTo(1280, yT + 8); c.stroke(); c.beginPath(); c.moveTo(0, 706); c.lineTo(1280, 706); c.stroke();
}
export function rohr(c, a, b, w = 10, col = "#fff") {
  c.strokeStyle = INK; c.lineWidth = w + 7; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
// Tor: side 0/1, h Höhe; alt = Höhe des Grundtors (darüber goldene Aufsätze)
export function tor(c, side, h, o = {}) {
  const X = x => side ? 1280 - x : x, y = G - h, fx = 52, k = 44, col = o.col || "#fff";
  const A = [X(GW), y], B = [X(8), y], Af = [X(GW + 40), y - 30], Bf = [X(48), y - 30], AfG = [X(GW + 40), G - k], BfG = [X(48), G - k];
  if (o.teil !== "vorn") {
    c.fillStyle = o.innen || "rgba(0,0,30,.35)"; c.beginPath(); c.moveTo(...Af); c.lineTo(...Bf); c.lineTo(X(8), y); c.lineTo(X(8), G); c.lineTo(...BfG); c.lineTo(...AfG); c.fill();
    c.strokeStyle = o.netz || "rgba(255,255,255,.4)"; c.lineWidth = 1.8;
    for (let i = 0; i <= 6; i++) { const x = GW + 40 - i * 17; c.beginPath(); c.moveTo(X(x), y - 30); c.lineTo(X(x), G - k); c.stroke(); }
    for (let q = y - 30; q < G - k; q += 21) { c.beginPath(); c.moveTo(X(GW + 40), q); c.lineTo(X(48), q); c.lineTo(X(8), q + 34); c.stroke(); }
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(X(GW - i * 21), y); c.lineTo(X(GW + 40 - i * 21), y - 30); c.stroke(); }
    rohr(c, Af, AfG, 6, "#cfd3e6"); rohr(c, Af, Bf, 5, "#cfd3e6"); if (o.teil) return;
  }
  c.strokeStyle = o.netz || "rgba(255,255,255,.22)"; c.lineWidth = 1.5;
  if (!o.ohneNetz) { for (let x = 8; x < GW; x += 19) { c.beginPath(); c.moveTo(X(x), y); c.lineTo(X(x), G); c.stroke(); } for (let q = y + 20; q < G; q += 20) { c.beginPath(); c.moveTo(X(8), q); c.lineTo(X(GW), q); c.stroke(); } }
  rohr(c, A, Af, 8, col); rohr(c, B, [X(8), G], 6, col); rohr(c, A, B, 10, col); rohr(c, A, [X(GW), G], 11, col);
}
export function schatten(c, x, r = 50, a = 0.35) { c.fillStyle = `rgba(5,5,30,${a})`; c.beginPath(); c.ellipse(x, G + 3, r, 9, 0, 0, TAU); c.fill(); }
export function kopf(c, id, x, y, o = {}) {
  const r = o.r || 54, d = o.dir || 1; schatten(c, x, 46 - Math.min(20, (G - y) / 20));
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); drawHead(c, id, 0, 0, r, { dir: d, look: o.look ?? 0, mood: o.mood, effort: o.effort, t: 1 }); c.restore();
  const sx = x + (o.sx ?? d * 16), sy = y + (o.sy ?? r + 2);
  drawWornShoe(c, null, sx, sy, 24, d, o.team, o.sr || 0, 1);
}
export function schweif(c, pts, rgb) { // pts vom Ball weg: ein Band, das spitz ausläuft
  const n = pts.length - 1, L = [], R = [];
  const at = u => { const k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k, p = i => pts[Math.max(0, Math.min(n, i))], q = d => { const [a, b, e, g] = [p(k - 1)[d], p(k)[d], p(k + 1)[d], p(k + 2)[d]]; return b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - g + f * (3 * (b - e) + g - a))); }; return [q(0), q(1)]; };
  for (const [w, a] of [[25, 0.4], [14, 0.75]]) {
    L.length = R.length = 0;
    for (let i = 0; i <= 40; i++) { const u = i / 40, [x, y] = at(u), [x2, y2] = at(Math.min(1, u + 0.02)), [x1, y1] = at(Math.max(0, u - 0.02)), l = Math.hypot(x2 - x1, y2 - y1) || 1, k = w * (1 - u) / l; L.push([x - (y2 - y1) * k, y + (x2 - x1) * k]); R.unshift([x + (y2 - y1) * k, y - (x2 - x1) * k]); }
    c.fillStyle = `rgba(${rgb},${a})`; c.beginPath(); poly([...L, ...R])(c); c.fill();
  }
}
export function leiste(c, l, r, mitte) { // Anzeige oben: Köpfe links und rechts, mitte zeichnet
  const x = 340, w = 600;
  shape(c, box(x, 12, w, 60, 18), "rgba(8,14,40,.92)", INK, 4);
  inside(c, box(x + 2, 14, w - 4, 56, 16), () => { c.fillStyle = "#ff6b1a"; c.fillRect(x, 12, 9, 60); c.fillStyle = "#22d3ee"; c.fillRect(x + w - 9, 12, 9, 60); });
  drawHead(c, l[0], x + 42, 44, 21, { dir: 1, t: 1 }); drawHead(c, r[0], x + w - 42, 44, 21, { dir: -1, t: 1 });
  c.font = "900 18px Nunito"; c.fillStyle = "#fff"; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText(l[1], x + 76, 33); c.textAlign = "right"; c.fillText(r[1], x + w - 76, 33);
  [0, 1].forEach(i => { const bx = i ? x + w - 206 : x + 76; c.fillStyle = "rgba(255,255,255,.15)"; c.beginPath(); c.roundRect(bx, 48, 130, 9, 5); c.fill(); c.fillStyle = i ? "#22d3ee" : "#ff6b1a"; c.beginPath(); c.roundRect(i ? bx + 50 : bx, 48, i ? 80 : 95, 9, 5); c.fill(); });
  mitte();
}
export function funken(c, x, y, n, R, col, seed = 3) { const q = rng(seed * 7919); for (let i = 0; i < n; i++) { const a = q(0, TAU), d = R * q(0.35, 1), s = q(2, 6); c.fillStyle = col[i % col.length]; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s, 0, TAU); c.fill(); } }
export function krone(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const p = k => { k.moveTo(-40, 14); k.lineTo(-50, -34); k.lineTo(-24, -12); k.lineTo(0, -50); k.lineTo(24, -12); k.lineTo(50, -34); k.lineTo(40, 14); k.quadraticCurveTo(0, 24, -40, 14); };
  shape(c, p, null, "#fff", 18); shape(c, p, lin(c, -50, 20, [[0, "#fff6b0"], [0.5, "#ffd02b"], [1, "#f09000"]]), INK, 7);
  c.strokeStyle = "rgba(170,90,0,.6)"; c.lineWidth = 4; c.beginPath(); c.moveTo(-41, 3); c.quadraticCurveTo(0, 13, 41, 3); c.stroke();
  for (const [a, b] of [[-50, -36], [0, -53], [50, -36]]) shape(c, ell(a, b, 7), "#fff6c0", INK, 5);
  [["#ff3d6e", -22, -2], ["#2bd4ff", 0, 0], ["#46e07c", 22, -2]].forEach(([f, a, b]) => shape(c, ell(a, b, 6, 6), f, INK, 3.5));
  c.restore();
}
// ---- Boss-Zusätze ----
/** Boss-Anzeige: fünf Edelsteine je Seite, die des Königs sitzen in seiner Krone */
export function bossLeiste(c, id, name, du, er) {
  shape(c, box(330, 12, 620, 60, 18), "rgba(20,8,40,.94)", "#ffd02b", 4);
  drawHead(c, id, 374, 44, 21, { dir: 1, t: 1 }); drawHead(c, "kaiser", 906, 46, 21, { dir: -1, t: 1, mood: "angry" });
  c.font = "900 17px Nunito"; c.fillStyle = "#fff"; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText(name, 408, 31); c.textAlign = "right"; c.fillText("KING", 872, 31);
  const gem = (x, y, on, f) => shape(c, poly([[x - 9, y - 3], [x - 5, y - 9], [x + 5, y - 9], [x + 9, y - 3], [x, y + 9]]), on ? f : "rgba(255,255,255,.14)", on ? INK : "rgba(255,255,255,.3)", 2.5);
  for (let i = 0; i < 5; i++) { gem(418 + i * 25, 54, i < du, "#ff8a2b"); gem(862 - i * 25, 54, i < er, "#2bd4ff"); }
  krone(c, 640, 44, 0.42); txt(c, du, 584, 43, 38, "#fff", { lw: 6 }); txt(c, er, 696, 43, 38, "#fff", { lw: 6 });
}
export function shadeRund(c, p, col, hell, dunkel, x0, x1, lw = 6) { shape(c, p, linX(c, x0, x1, [[0, hell], [0.45, col], [1, dunkel]]), INK, lw); }
export function strich(c, pts, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
export function blitz(c, x, y, r, col, n = 10, rot = 0) { shape(c, star(x, y, r, r * 0.55, n, rot), col, INK, 5); }
