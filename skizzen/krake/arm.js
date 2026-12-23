// Gemeinsame Zeichenteile der drei Kraken: Fangarm, Kopf, aufgebrochener Rasen
import { INK, TAU, blit, box, clamp, ell, inside, layer, mix, rng, shape, strich } from "../kit.js";

export const LILA = { n: "lila", haut: "#8b45f2", dunkel: "#6426c4", hell: "#b98bff", bauch: "#ffb7e0", napf: "#ff7cc0" };
export const KORALLE = { n: "koralle", haut: "#ff4d7e", dunkel: "#cc2360", hell: "#ff92ae", bauch: "#ffe0b8", napf: "#ffb16a" };
export const BLAU = { n: "blau", haut: "#4a57ee", dunkel: "#2f33b8", hell: "#8b9bff", bauch: "#fff0a6", napf: "#ffc83d" };

const cr = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
/** Fangarm durch die Punkte pts, Breite w0 (Wurzel) bis w1 (Spitze). seite: wo die Saugnäpfe sitzen (1/-1).
 *  von/bis: nur ein Stück davon (0..1), damit etwas zwischen zwei Windungen passt. */
export function arm(c, pts, w0, w1, F, { seite = 1, von = 0, bis = 1, je = 9 } = {}) {
  const n = (pts.length - 1) * je, P = [];
  for (let i = 0; i <= n; i++) {
    const k = Math.min(pts.length - 2, Math.floor(i / je)), t = i / je - k, p = j => pts[clamp(j, 0, pts.length - 1)];
    P.push([cr(p(k - 1)[0], p(k)[0], p(k + 1)[0], p(k + 2)[0], t), cr(p(k - 1)[1], p(k)[1], p(k + 1)[1], p(k + 2)[1], t)]);
  }
  let weg = 0; const Q = P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    if (i) weg += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
    return { x: p[0], y: p[1], nx: -dy / l * seite, ny: dx / l * seite, w: mix(w0, w1, i / n) / 2, d: weg };
  });
  const i0 = Math.round(von * n), i1 = Math.round(bis * n), band = (a, b, o0, o1) => { c.beginPath(); for (let i = a; i <= b; i++) { const q = Q[i]; c.lineTo(q.x + q.nx * q.w * o0, q.y + q.ny * q.w * o0); } for (let i = b; i >= a; i--) { const q = Q[i]; c.lineTo(q.x + q.nx * q.w * o1, q.y + q.ny * q.w * o1); } c.closePath(); };
  const rand = (a, b, o) => { for (let i = a; i <= b; i++) { const q = Q[i], x = q.x + q.nx * q.w * o, y = q.y + q.ny * q.w * o; i === a ? c.moveTo(x, y) : c.lineTo(x, y); } };
  const napf = []; for (let d = w0 * 0.3, i = 0; i < n;) { while (i < n && Q[i].d < d) i++; napf.push(i); d += Math.max(9, Q[i].w * 1.02); }
  c.lineCap = "round";
  if (i1 === n) { const q = Q[n]; c.beginPath(); c.arc(q.x, q.y, q.w + 4.5, 0, TAU); c.fillStyle = INK; c.fill(); }
  const st = 6;
  // stückweise von der Wurzel zur Spitze: so liegt bei Schlingen das vordere Stück sauber über dem hinteren
  for (let a = i0; a < i1; a += st) {
    const b = Math.min(i1, a + st), v = Math.max(i0, a - 1);
    c.beginPath(); rand(a, b, 1); rand(a, b, -1); strich(c, 10, INK);
    band(v, b, -1, 1); c.fillStyle = F.haut; c.fill(); band(v, b, -0.78, -0.42); c.fillStyle = F.hell; c.fill();
    band(v, b, 0.12, 1); c.fillStyle = F.dunkel; c.fill(); band(v, b, 0.28, 1); c.fillStyle = F.bauch; c.fill();
  }
  if (i1 === n) { const q = Q[n]; c.beginPath(); c.arc(q.x, q.y, q.w, 0, TAU); c.fillStyle = F.haut; c.fill(); }
  for (const i of napf) if (i > i0 + 1 && i < i1 - 1) {
    const q = Q[i], x = q.x + q.nx * q.w * 0.66, y = q.y + q.ny * q.w * 0.66, r = Math.max(3, q.w * 0.36), w = Math.atan2(q.ny, q.nx);
    c.beginPath(); c.ellipse(x, y, r * 0.86, r, w, 0, TAU); c.fillStyle = F.napf; c.fill(); if (r > 5) { strich(c, 2.5, INK); c.beginPath(); c.ellipse(x, y, r * 0.36, r * 0.46, w, 0, TAU); c.fillStyle = F.dunkel; c.fill(); }
  }
}

/** Alles unter der Rasenlinie wegschneiden: was darüber ist, kommt aus dem Boden */
export const ausBoden = (c, fn) => { c.save(); c.beginPath(); c.rect(-1500, -1500, 4000, 1508); c.clip(); fn(); c.restore(); };
/** Loch: hinten dunkle Öffnung, vorn Erdbrocken und Rasenfetzen. b: halbe Breite, k: 0..1 aufgebrochen */
export function loch(c, x, b, k, vorn) {
  if (k < 0.03) return;
  c.save(); c.translate(x, 0); c.scale(k, k);
  blit(c, layer(`krake-loch${b}${vorn ? "v" : "h"}`, -b - 50, -60, b + 50, 50, q => {
    const r = rng(b + 5);
    if (!vorn) {
      shape(q, u => { for (let i = 0; i <= 14; i++) { const w = Math.PI + i / 14 * Math.PI, z = i % 2 ? 1.24 : 1.02; u.lineTo(Math.cos(w) * (b + 8) * z, 4 + Math.sin(w) * 24 * z); } u.closePath(); }, "#3fc763", INK, 5);
      shape(q, ell(0, 4, b, 17), "#3a2230", INK, 5); return;
    }
    for (let i = 0; i < Math.round(b / 9); i++) { const n = Math.round(b / 9) - 1, u = i / n * 2 - 1, g = r(13, 21), px = u * (b + 8), py = 6 + Math.sqrt(Math.max(0, 1 - u * u)) * 13; shape(q, u2 => { for (let j = 0; j < 6; j++) { const w = j / 6 * TAU + r(0, 0.5); u2.lineTo(px + Math.cos(w) * g, py + Math.sin(w) * g * 0.8); } u2.closePath(); }, i % 3 ? "#8a5a3c" : "#a87148", INK, 4); if (i % 2 === 0) shape(q, u2 => { u2.moveTo(px - 17, py - 5); u2.lineTo(px - 12, py - 25); u2.lineTo(px - 3, py - 13); u2.lineTo(px + 4, py - 29); u2.lineTo(px + 10, py - 13); u2.lineTo(px + 18, py - 20); u2.lineTo(px + 17, py - 3); u2.closePath(); }, "#3fc763", INK, 4); }
  }));
  c.restore();
}

const form = (w, h) => u => { u.moveTo(-w * 0.36, 30); u.bezierCurveTo(-w * 0.34, -h * 0.2, -w * 0.52, -h * 0.34, -w * 0.5, -h * 0.6); u.bezierCurveTo(-w * 0.47, -h * 0.9, -w * 0.25, -h, 0, -h); u.bezierCurveTo(w * 0.25, -h, w * 0.47, -h * 0.9, w * 0.5, -h * 0.6); u.bezierCurveTo(w * 0.52, -h * 0.34, w * 0.34, -h * 0.2, w * 0.36, 30); u.closePath(); };
/** Kopf ohne Gesicht, Fuß bei 0,0 */
export const rumpf = (c, w, h, F) => blit(c, layer(`krake-rumpf${w}-${h}${F.n}`, -w * 0.55, -h - 10, w * 0.55, 34, q => {
  const p = form(w, h); shape(q, p, F.haut, null);
  inside(q, p, () => {
    q.fillStyle = F.dunkel; q.beginPath(); q.moveTo(w * 0.2, -h * 1.1); q.bezierCurveTo(w * 0.5, -h * 0.7, w * 0.42, -h * 0.3, w * 0.1, -h * 0.13); q.lineTo(-w * 0.5, -h * 0.1); q.lineTo(-w * 0.5, 40); q.lineTo(w, 40); q.lineTo(w, -h * 1.1); q.fill();
    for (const [x, y, r] of [[-0.1, -0.88, 0.075], [0.09, -0.92, 0.045], [0.02, -0.78, 0.035]]) { q.fillStyle = F.dunkel; q.beginPath(); q.ellipse(x * w, y * h, r * w, r * w * 0.8, 0, 0, TAU); q.fill(); }
    q.beginPath(); q.ellipse(0, -h * 0.55, w * 0.42, h * 0.37, 0, Math.PI * 1.06, Math.PI * 1.32); strich(q, w * 0.055, F.hell);
  });
  shape(q, p, null, INK, 6);
}));
/** Großes Auge: bx, by Blick (-1..1), lid 0 offen .. 1 zu (lachend) */
export function glotz(c, x, y, r, bx, by, F, lid = 0) {
  if (lid > 0.8) { c.beginPath(); c.arc(x, y + r * 0.35, r * 0.78, Math.PI * 1.08, Math.PI * 1.92); strich(c, r * 0.3, INK); return; }
  shape(c, ell(x, y, r, r * 1.1), "#fff", INK, 5);
  inside(c, ell(x, y, r - 2, r * 1.1 - 2), () => {
    c.fillStyle = INK; c.beginPath(); c.ellipse(x + bx * r * 0.42, y + by * r * 0.45, r * 0.54, r * 0.6, 0, 0, TAU); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x + bx * r * 0.42 - r * 0.18, y + by * r * 0.45 - r * 0.24, r * 0.19, 0, TAU); c.arc(x + bx * r * 0.42 + r * 0.2, y + by * r * 0.45 + r * 0.22, r * 0.09, 0, TAU); c.fill();
    if (lid > 0) { c.fillStyle = F.dunkel; c.fillRect(x - r, y - r * 1.15, r * 2, r * 2.3 * lid); c.fillStyle = INK; c.fillRect(x - r, y - r * 1.15 + r * 2.3 * lid, r * 2, 5); }
  });
}
export const wangen = (c, x, y, d) => { c.fillStyle = "rgba(255,150,190,.75)"; for (const f of [-1, 1]) { c.beginPath(); c.ellipse(x + f * d, y, d * 0.24, d * 0.15, 0, 0, TAU); c.fill(); } };
export const lachen = (c, x, y, b) => { const p = u => { u.moveTo(x - b, y); u.quadraticCurveTo(x, y + b * 0.35, x + b, y); u.quadraticCurveTo(x + b * 0.75, y + b * 1.15, x, y + b * 1.15); u.quadraticCurveTo(x - b * 0.75, y + b * 1.15, x - b, y); u.closePath(); }; shape(c, p, "#6b1235", null); inside(c, p, () => { c.fillStyle = "#ff7a94"; c.beginPath(); c.ellipse(x, y + b * 1.1, b * 0.55, b * 0.4, 0, 0, TAU); c.fill(); }); shape(c, p, null, INK, 5); };
export { box };
