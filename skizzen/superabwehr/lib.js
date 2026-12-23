import { drawHead, drawBall, drawWornShoe } from "/js/ui/render/art.js";
export { drawHead, drawBall };
export * from "/js/ui/render/layers.js";
import { shape, box, ell, poly, inside, lin, linX, glow, rng, star } from "/js/ui/render/layers.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
export { INK, TAU, shade };
export const W = 1763, G = 640, FT = 330, M = W / 2, GW = 112;
export const kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
export const TEAM = ["#ff6b1a", "#22d3ee"];
export async function start(cv) {
  const f = new FontFace("Lilita One", "url(/fonts/lilita.woff2)"), n = new FontFace("Nunito", "url(/fonts/nunito-900.woff2)", { weight: "900" });
  for (const q of [f, n]) { await q.load(); document.fonts.add(q); }
  const c = cv.getContext("2d"); c.lineJoin = c.lineCap = "round"; return c;
}
export function cam(c, s, ox, oy) { c.setTransform(s, 0, 0, s, ox, oy); }
const far = (x, y) => [M + (x - M) * 0.955, y - 78 + (G - y) * 0.05];
// Rohr mit Kontur und gewickelten Streifen
export function tube(c, x1, y1, x2, y2, w, a, b) {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
  c.save(); c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = w + 7; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = a; c.lineWidth = w; c.stroke();
  if (b) { c.fillStyle = b; const st = w * 1.5; for (let k = 0; k < l - st * 0.5; k += st * 1.35) { const p = (d, o) => [x1 + ux * d - uy * o, y1 + uy * d + ux * o], h = w / 2, e = Math.min(l, k + st * 0.62); c.beginPath(); c.moveTo(...p(k, -h)); c.lineTo(...p(e, -h)); c.lineTo(...p(Math.min(l, e + h), h)); c.lineTo(...p(Math.min(l, k + h), h)); c.fill(); } }
  c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = w * 0.2; c.beginPath(); c.moveTo(x1 + uy * w * 0.24, y1 - ux * w * 0.24); c.lineTo(x2 + uy * w * 0.24, y2 - ux * w * 0.24); c.stroke(); c.restore();
}
function net(c, A, B, C, E, n, al, col) {
  c.strokeStyle = `rgba(${col},${al})`; c.lineWidth = 1.8;
  c.save(); c.beginPath(); for (const p of [A, B, C, E]) c.lineTo(...p); c.clip(); c.beginPath();
  const xs = [A, B, C, E].map(p => p[0]), ys = [A, B, C, E].map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), h = y1 - y0;
  for (let x = x0 - h; x < x1 + h; x += n) { c.moveTo(x, y0); c.lineTo(x + h, y1); c.moveTo(x, y0); c.lineTo(x - h, y1); } c.stroke(); c.restore();
}
export function goal(c, side, front, o) {
  const gh = o.gh || 226, by = G - gh, gl = side ? W - GW : GW, xb = side ? W - 8 : 8, [a, b] = o.cols, w = o.w || 12, N = o.net || "255,255,255";
  const T = far(gl, by), F = far(gl, G), Tb = far(xb, by), Fb = far(xb, G);
  if (!front) {
    c.fillStyle = "rgba(10,10,50,.28)"; c.beginPath(); [T, Tb, Fb, F].forEach(p => c.lineTo(...p)); c.fill(); c.beginPath(); [[gl, G], [xb, G], Fb, F].forEach(p => c.lineTo(...p)); c.fill();
    net(c, T, Tb, Fb, F, 20, .5, N); net(c, [xb, by], Tb, Fb, [xb, G], 20, .4, N); net(c, [gl, by], [xb, by], Tb, T, 20, .4, N);
    tube(c, ...F, ...T, w * .75, shade(a, -.12), b); tube(c, ...T, ...Tb, w * .65, shade(a, -.12), b); tube(c, ...Tb, ...Fb, w * .6, shade(a, -.15)); 
  } else {
    net(c, [gl, by], [xb, by], [xb, G], [gl, G], 22, .32, N);
    tube(c, gl, by, ...T, w * .85, a, b); tube(c, xb, by, xb, G, w * .6, a); tube(c, gl, G, xb, G, w * .5, a); tube(c, xb, by, gl, by, w, a, b); tube(c, gl, G, gl, by, w * 1.1, a, b);
  }
}
export const schatten = (c, x, r, a = .3, y = G) => { c.fillStyle = `rgba(10,10,50,${a})`; c.beginPath(); c.ellipse(x, y + 3, r, r * .17, 0, 0, TAU); c.fill(); };
// Spieler wie im Spiel: Kopf r 54, Schuh auf dem Kreis (a = Winkel in Grad, 0 unten)
export function spieler(c, i, ch, x, y, o = {}) {
  const r = 54 * (o.sc || 1), dir = o.dir || (i ? -1 : 1), a = (o.a || 0) * Math.PI / 180, R = r * 1.25, sr = 20 * (o.sc || 1);
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.sx || 1, o.sy || 1); drawHead(c, ch, 0, 0, r, { dir, look: o.look ?? 0, mood: o.mood || "", t: 1, effort: o.effort });
  c.restore();
  const tilt = a * .55; drawWornShoe(c, o.shoe, x + Math.sin(a) * R * dir - dir * sr * .35 * Math.cos(tilt), y + Math.cos(a) * R - (o.a ? 0 : 7), sr, dir, TEAM[i], -dir * tilt, 1);
}
export function txt(c, s, x, y, size, fill = "#fff", o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.font = `${size}px "Lilita One"`; c.textAlign = o.al || "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  if (o.line !== 0) { c.strokeStyle = o.ink || INK; c.lineWidth = o.line || size * .2; c.strokeText(s, 0, o.dy ?? size * .05); c.strokeText(s, 0, 0); } c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}
export function hud(c, a, b, na, nb, s, zeit, sub, m = [70, 45]) {   // in Bildpixeln
  c.save(); c.setTransform(.86, 0, 0, .86, 640, 10); const y = 0, box2 = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
  box2(-297, 5, 600, 56, 16, "rgba(0,0,0,.35)"); box2(-300, 0, 600, 56, 16, "rgba(8,14,40,.93)");
  [0, 1].forEach(i => { const d = i ? 1 : -1; c.save(); c.beginPath(); c.roundRect(-300, 0, 600, 56, 16); c.clip(); c.fillStyle = TEAM[i]; c.fillRect(i ? 292 : -300, 0, 8, 56); c.restore();
    drawHead(c, i ? b : a, d * 260, 30, 17, { dir: -d, t: 1 }); c.font = "900 18px Nunito"; c.fillStyle = "#fff"; c.textAlign = i ? "right" : "left"; c.textBaseline = "middle"; c.fillText(i ? nb : na, d * 224, 19);
    box2(i ? 74 : -224, 35, 150, 9, 5, "rgba(255,255,255,.14)"); const w = 1.5 * m[i]; box2(i ? 224 - w : -224, 35, w, 9, 5, TEAM[i]); });
  txt(c, s[0], -40, 25, 34, TEAM[0], { line: 0 }); txt(c, s[1], 40, 25, 34, TEAM[1], { line: 0 }); txt(c, "–", 0, 23, 22, "rgba(255,255,255,.4)", { line: 0 }); txt(c, zeit, 0, 45, 15, "#fff", { line: 0 });
  c.font = "900 16px Nunito"; const tw = c.measureText(sub).width; box2(-tw / 2 - 14, 62, tw + 28, 24, 12, "rgba(8,14,40,.7)"); c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText(sub, 0, 75); c.restore();
}
export function konfetti(c, n, seed, x0, y0, x1, y1, cols, s = 1) {
  const r = rng(seed); for (let i = 0; i < n; i++) { c.save(); c.translate(r(x0, x1), r(y0, y1)); c.rotate(r(0, 6)); c.scale(1, r(.35, 1)); c.fillStyle = cols[i % cols.length]; const k = r(7, 13) * s; if (i % 4) c.fillRect(-k, -k / 2, k * 2, k); else { c.beginPath(); c.arc(0, 0, k * .7, 0, TAU); c.fill(); } c.restore(); }
}
// halbdurchsichtiges Nachbild am Stück (ohne durchscheinende Kontur)
export function nachbild(c, a, draw) { const o = document.createElement("canvas"); o.width = 1280; o.height = 720; const q = o.getContext("2d"); q.setTransform(c.getTransform()); q.lineJoin = q.lineCap = "round"; draw(q); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(o, 0, 0); c.restore(); }
