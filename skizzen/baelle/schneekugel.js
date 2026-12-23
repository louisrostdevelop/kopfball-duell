// Ball "Schneekugel": Winternacht im Glas auf rotem Sockel; Treffer wirbelt den Schnee am Glasrand entlang
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, EIS = "#8fe0ff", BLAU = "#1c5fc4", GOLD = "#ffcf3f";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
const eck = (c, r, P) => { c.beginPath(); for (const [x, y] of P) c.lineTo(x * r, y * r); c.closePath(); };
const huegel = (c, r, x, y, rx, ry, col) => { c.beginPath(); c.ellipse(x * r, y * r, rx * r, ry * r, 0, 0, TAU); fuell(c, col); };
/** Kugel und Sockel bleiben aufrecht und schaukeln mit der Drehung */
const pendel = s => 0.17 * Math.sin(s.a) + (s.hit < 1 ? 0.15 * Math.sin(s.hit * 17) * Math.exp(-s.hit * 5) : 0);

/** Schneekristall mit dunklem Rand, auf Hell und Dunkel lesbar */
function kristall(c, x, y, z, rot) {
  c.beginPath();
  for (let i = 0; i < 6; i++) { const w = rot + i * TAU / 6, co = Math.cos(w), si = Math.sin(w), p = (l, q) => [x + (co * l - si * q) * z, y + (si * l + co * q) * z]; c.moveTo(x, y); c.lineTo(...p(1, 0)); c.moveTo(...p(0.88, 0.32)); c.lineTo(...p(0.55, 0)); c.lineTo(...p(0.88, -0.32)); }
  c.lineCap = c.lineJoin = "round"; c.lineWidth = z * 0.52; c.strokeStyle = BLAU; c.stroke(); c.lineWidth = z * 0.23; c.strokeStyle = "#fff"; c.stroke();
}
function tanne(c, r) {
  c.beginPath(); c.rect(-r * 0.055, -r * 0.14, r * 0.11, r * 0.18); stroke(c, r * 0.08); fuell(c, "#9a5a30");
  const form = [[0, -0.86], [0.22, -0.5], [0.12, -0.5], [0.33, -0.1], [-0.33, -0.1], [-0.12, -0.5], [-0.22, -0.5]];
  eck(c, r, form); stroke(c, r * 0.12); fuell(c, "#2fd07f"); eck(c, r, [[0.02, -0.82], [0.22, -0.5], [0.12, -0.5], [0.33, -0.1], [0.08, -0.1]]); fuell(c, "#149a63");
  eck(c, r, [[0, -0.86], [0.15, -0.61], [0.05, -0.66], [-0.02, -0.57], [-0.15, -0.61]]); fuell(c, "#fff");
}
function haus(c, r) {
  const lw = r * 0.07;
  c.beginPath(); c.rect(r * 0.14, -r * 0.74, r * 0.14, r * 0.3); stroke(c, lw * 1.6); fuell(c, "#c8573f");
  c.beginPath(); c.rect(-r * 0.31, -r * 0.4, r * 0.62, r * 0.44); stroke(c, lw * 1.7); fuell(c, "#ffdca0");
  eck(c, r, [[-0.46, -0.36], [0, -0.79], [0.46, -0.36]]); stroke(c, lw * 2); fuell(c, "#ff7a1f");
  c.beginPath(); c.moveTo(-r * 0.33, -r * 0.5); c.lineTo(0, -r * 0.81); c.lineTo(r * 0.33, -r * 0.5); c.quadraticCurveTo(r * 0.22, -r * 0.43, r * 0.12, -r * 0.54); c.quadraticCurveTo(0, -r * 0.42, -r * 0.11, -r * 0.54); c.quadraticCurveTo(-r * 0.22, -r * 0.43, -r * 0.33, -r * 0.5); fuell(c, "#fff");
  c.beginPath(); c.roundRect(-r * 0.23, -r * 0.29, r * 0.22, r * 0.21, r * 0.03); stroke(c, lw); fuell(c, "#ffe94d");
  c.beginPath(); c.roundRect(r * 0.06, -r * 0.29, r * 0.17, r * 0.33, [r * 0.08, r * 0.08, 0, 0]); stroke(c, lw); fuell(c, "#8a3f2a");
}
/** Flocken hinter dem Haus: rieseln im Himmel; nach dem Treffer kreisen sie am Glas entlang (g = Wirbelstärke) */
function schnee(c, r, s) {
  const h = s.hit >= 0 && s.hit < 3 ? s.hit : 3, g = Math.min(1, (1 - Math.exp(-h * 24)) * Math.exp(-h * 1.8) * 1.5) * (h < 3), dreh = (1 - Math.exp(-h * 3)) * 6;
  if (g > 0.05) { c.lineCap = "round"; c.strokeStyle = "#e9f8ff"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, r * (0.75 - 0.12 * (i % 2)), i * 2.1 + dreh, i * 2.1 + dreh + 0.9); c.lineWidth = r * 0.07 * g; c.stroke(); } }
  c.beginPath();
  for (let i = 0; i < 15; i++) {
    const a = hash(i * 3.1), e = hash(i * 9.3), u = (hash(i * 5.7) + s.t * (0.1 + 0.07 * e)) % 1, w = i * 2.4 + dreh * (0.8 + 0.4 * e), d = 0.58 + 0.2 * a;
    const x = (a * 1.6 - 0.8 + Math.sin(s.t * 1.3 + i) * 0.05) * (1 - g) + Math.cos(w) * d * g, y = (u * 1.25 - 0.9) * (1 - g) + Math.sin(w) * d * g, q = 0.028 + 0.03 * e + 0.015 * g;
    c.moveTo((x + q) * r, y * r); c.arc(x * r, y * r, q * r, 0, TAU);
  }
  fuell(c, "#fff");
}
/** Umriss des Sockels: oben die Ellipse, unten ein gerader Fuss; p = Abbildung der Punkte */
function sockel(c, p) {
  c.moveTo(...p(-0.68, 0.64)); c.quadraticCurveTo(...p(0, 0.86), ...p(0.68, 0.64)); c.lineTo(...p(0.82, 1)); c.quadraticCurveTo(...p(0.84, 1.1), ...p(0.74, 1.1)); c.lineTo(...p(-0.74, 1.1)); c.quadraticCurveTo(...p(-0.84, 1.1), ...p(-0.82, 1)); c.closePath();
}
/** Windband der Spur als eine wellige Fläche */
function band(c, pts, r, b, col) {
  const L = pts.filter(p => p.age < DAUER); if (L.length < 3) return;
  const seite = (i, sg) => { const p = L[i], v = L[Math.max(0, i - 1)], n = L[Math.min(L.length - 1, i + 1)], dx = n.x - v.x, dy = n.y - v.y, u = p.age / DAUER, w = r * p.k * (sg * b * 0.5 * (1 - u) ** 0.8 + Math.sin(p.id * 0.5) * 0.22 * Math.min(1, u * 4)) / (Math.hypot(dx, dy) || 1); c.lineTo(p.x - dy * w, p.y + dx * w); };
  c.beginPath(); for (let i = 0; i < L.length; i++) seite(i, 1); for (let i = L.length - 1; i >= 0; i--) seite(i, -1); c.closePath(); fuell(c, col);
}
// Kristalle um das Glas beim Treffer: [Winkel, Weite, Grösse], der Sockel bleibt frei
const KRANZ = [[-2.95, 1.2, 0.12], [-2.3, 1.29, 0.19], [-1.5, 1.22, 0.13], [-0.85, 1.3, 0.21], [-0.1, 1.23, 0.14]];

const Schneekugel = {
  idee: "Winternacht im Glas, der Sockel steht immer wieder auf", shade: false,
  path(c, r, s) { const w = pendel(s), co = Math.cos(w) * r, si = Math.sin(w) * r; c.arc(0, 0, r, 0, TAU); c.closePath(); sockel(c, (x, y) => [x * co - y * si, x * si + y * co]); },
  draw(c, r, s) {
    c.save(); c.rotate(pendel(s)); c.lineJoin = "round";
    const g = c.createLinearGradient(0, -r, 0, r * 0.5); g.addColorStop(0, "#182a86"); g.addColorStop(1, "#4f7bf2"); circ(c, 0, 0, r); fuell(c, g);
    c.save(); c.clip();
    c.beginPath(); c.arc(r * 0.4, -r * 0.5, r * 0.19, -1.2, 2.6); c.quadraticCurveTo(r * 0.51, -r * 0.41, r * 0.469, -r * 0.677); fuell(c, "#fff0a8");
    huegel(c, r, 0.62, 0.72, 0.75, 0.52, "#9fc0ff"); schnee(c, r, s); huegel(c, r, -0.1, 0.96, 1.2, 0.62, "#fff");
    c.save(); c.translate(-r * 0.47, r * 0.47); tanne(c, r); c.restore();
    c.save(); c.translate(r * 0.2, r * 0.52); haus(c, r); c.restore();
    huegel(c, r, 0.1, 1.2, 1.2, 0.68, "#dcebff"); c.restore(); c.restore();
    // Glasrand: schmaler Lichtsaum mit drei hellen Bögen, die das Rollen zeigen
    c.lineCap = "round"; circ(c, 0, 0, r * 0.91); c.lineWidth = r * 0.1; c.strokeStyle = "#49b4f5"; c.stroke();
    for (const [w, l] of [[0, 1.1], [2.2, 0.5], [3.9, 0.8]]) { c.beginPath(); c.arc(0, 0, r * 0.91, s.a + w, s.a + w + l); c.lineWidth = r * 0.075; c.strokeStyle = "#fff"; c.stroke(); }
    circ(c, 0, 0, r); stroke(c, r * 0.12);
    c.beginPath(); c.arc(0, 0, r * 0.74, -2.75, -2.15); c.lineWidth = r * 0.11; c.strokeStyle = "rgba(255,255,255,.85)"; c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.74, -1.92, -1.9); c.stroke();
    c.save(); c.rotate(pendel(s)); const p = (x, y) => [x * r, y * r];
    c.beginPath(); sockel(c, p); stroke(c, r * 0.12); fuell(c, "#e8304f");
    c.save(); c.clip(); c.fillStyle = "#a81840"; c.fillRect(-r, r * 0.98, 2 * r, r * 0.2); c.beginPath(); c.moveTo(-r * 0.8, r * 0.66); c.quadraticCurveTo(0, r * 0.92, r * 0.8, r * 0.66); c.lineWidth = r * 0.1; c.strokeStyle = GOLD; c.stroke(); c.restore();
    for (const x of [-0.45, 0, 0.45]) { circ(c, x * r, r * 0.93, r * 0.065); fuell(c, GOLD); }
    c.restore();
  },
  over(c, r, s) {
    const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return;
    const weg = 1 - (1 - u) ** 3, m = Math.min(1, 0.3 + u * 7, (1 - u) * 2.6);
    KRANZ.forEach(([w, d, z], i) => { const q = w + weg * 0.25, e = r * (1 + (d - 1) * weg); kristall(c, Math.cos(q) * e, Math.sin(q) * e, r * z * m, u * 3 + i); });
  },
  trail(c, pts, r) {
    band(c, pts, r, 1.5, BLAU); band(c, pts, r, 1.24, "#4db8ff"); band(c, pts, r, 0.6, "#c9f2ff");
    for (const p of pts) { const u = p.age / DAUER; if (p.id % 4 || u > 0.95) continue; const sg = p.id % 8 ? 1 : -1; kristall(c, p.x, p.y + sg * r * (0.4 + 0.4 * u) + u * u * r * 0.4, r * (0.26 + 0.14 * hash(p.id)) * (1 - u * 0.55) * p.k, p.id + u * 4); }
  },
};
export const varianten = [Schneekugel];
