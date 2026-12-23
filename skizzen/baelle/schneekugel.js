// Ball "Schneekugel": warmes Häuschen im Abendrot unter Glas; der Schnee treibt mit der Drehung, ein Treffer wirbelt ihn auf
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, BLAU = "#2f7fd8", GOLD = "#ffcf3f";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
const eck = (c, r, P) => { c.beginPath(); for (const [x, y] of P) c.lineTo(x * r, y * r); c.closePath(); };
const huegel = (c, r, x, y, rx, ry, col) => { c.beginPath(); c.ellipse(x * r, y * r, rx * r, ry * r, 0, 0, TAU); fuell(c, col); };
/** Kugel und Sockel bleiben aufrecht und schaukeln mit der Drehung */
const pendel = s => 0.1 * Math.sin(s.a) + (s.hit < 1 ? 0.13 * Math.sin(s.hit * 17) * Math.exp(-s.hit * 5) : 0);

/** Schneekristall mit blauem Rand, auf Hell und Dunkel lesbar */
function kristall(c, x, y, z, rot) {
  c.beginPath();
  for (let i = 0; i < 6; i++) { const w = rot + i * TAU / 6, co = Math.cos(w), si = Math.sin(w), p = (l, q) => [x + (co * l - si * q) * z, y + (si * l + co * q) * z]; c.moveTo(x, y); c.lineTo(...p(1, 0)); c.moveTo(...p(0.88, 0.32)); c.lineTo(...p(0.55, 0)); c.lineTo(...p(0.88, -0.32)); }
  c.lineCap = c.lineJoin = "round"; c.lineWidth = z * 0.56; c.strokeStyle = BLAU; c.stroke(); c.lineWidth = z * 0.25; c.strokeStyle = "#fff"; c.stroke();
}
/** Tanne im Hintergrund, ohne Kontur, damit das Haus vorn steht */
function tanne(c, r, x, y, z) {
  c.save(); c.translate(x * r, y * r); c.scale(z * 0.62, z);
  eck(c, r, [[0, -1], [0.26, -0.6], [0.15, -0.6], [0.4, -0.1], [-0.4, -0.1], [-0.15, -0.6], [-0.26, -0.6]]); c.lineWidth = r * 0.08; c.strokeStyle = "#0c5c58"; c.stroke(); fuell(c, "#1fae7a");
  eck(c, r, [[0, -1], [0.17, -0.73], [0.05, -0.78], [-0.04, -0.69], [-0.17, -0.73]]); fuell(c, "#fff"); c.restore();
}
function haus(c, r) {
  const lw = r * 0.11;
  c.beginPath(); c.rect(r * 0.2, -r * 0.88, r * 0.17, r * 0.35); stroke(c, lw); fuell(c, "#c8473f"); c.beginPath(); c.roundRect(r * 0.16, -r * 0.95, r * 0.25, r * 0.12, r * 0.05); stroke(c, lw * 0.8); fuell(c, "#fff");
  c.beginPath(); c.rect(-r * 0.42, -r * 0.46, r * 0.84, r * 0.52); stroke(c, lw); fuell(c, "#e07a35"); c.fillStyle = "#b8541f"; c.fillRect(-r * 0.42, -r * 0.46, r * 0.84, r * 0.13);
  c.beginPath(); c.roundRect(-r * 0.3, -r * 0.31, r * 0.32, r * 0.25, r * 0.04); stroke(c, r * 0.09); fuell(c, "#fff27a"); c.beginPath(); c.moveTo(-r * 0.14, -r * 0.31); c.lineTo(-r * 0.14, -r * 0.06); stroke(c, r * 0.045);
  c.beginPath(); c.roundRect(r * 0.12, -r * 0.31, r * 0.2, r * 0.38, [r * 0.1, r * 0.1, 0, 0]); stroke(c, r * 0.09); fuell(c, "#8a2f3a");
  // dicke Schneehaube als ganzes Dach
  c.beginPath(); c.moveTo(0, -r * 0.93); c.quadraticCurveTo(r * 0.09, -r * 0.92, r * 0.58, -r * 0.46); c.quadraticCurveTo(r * 0.6, -r * 0.3, r * 0.45, -r * 0.35); c.quadraticCurveTo(r * 0.32, -r * 0.27, r * 0.22, -r * 0.42); c.quadraticCurveTo(r * 0.08, -r * 0.32, -r * 0.02, -r * 0.45); c.quadraticCurveTo(-r * 0.16, -r * 0.3, -r * 0.28, -r * 0.41); c.quadraticCurveTo(-r * 0.42, -r * 0.26, -r * 0.5, -r * 0.35); c.quadraticCurveTo(-r * 0.62, -r * 0.34, -r * 0.58, -r * 0.46); c.quadraticCurveTo(-r * 0.09, -r * 0.92, 0, -r * 0.93); c.closePath();
  stroke(c, lw); fuell(c, "#fff"); c.save(); c.clip(); eck(c, r, [[0.04, -1], [0.7, -0.4], [0.7, -0.2], [0.3, -0.2]]); fuell(c, "#cfe0ff"); c.restore();
}
/** Schnee treibt mit der Drehung am Glas entlang; g = Wirbel nach dem Treffer: mehr, grösser, überall */
function schnee(c, r, s, g, vorn) {
  const dreh = s.a + (s.hit < 3 ? (1 - Math.exp(-s.hit * 4)) * 5 : 5);
  if (g > 0.05 && !vorn) { c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, r * (0.72 - 0.14 * i), i * 2.1 + dreh, i * 2.1 + dreh + 1.3); c.lineWidth = r * 0.1 * g; c.stroke(); } }
  c.beginPath();
  for (let i = vorn ? 1 : 0; i < 22; i += 2) {
    const w = i * 2.4 + dreh * (0.8 + 0.4 * hash(i)), d = (vorn ? 0.25 + 0.5 * hash(i * 3.1) : 0.5 + 0.25 * hash(i * 3.1)) * r, q = (0.035 + 0.03 * hash(i * 9.3)) * r * (vorn ? g * 1.5 : 1 + 0.4 * g), x = Math.cos(w) * d, y = Math.sin(w) * d;
    c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU);
  }
  fuell(c, "#fff");
}
/** Umriss des Sockels; p = Abbildung der Punkte */
function sockel(c, p) {
  c.moveTo(...p(-0.7, 0.6)); c.quadraticCurveTo(...p(0, 0.8), ...p(0.7, 0.6)); c.lineTo(...p(0.8, 0.94)); c.quadraticCurveTo(...p(0.82, 1.04), ...p(0.72, 1.04)); c.lineTo(...p(-0.72, 1.04)); c.quadraticCurveTo(...p(-0.82, 1.04), ...p(-0.8, 0.94)); c.closePath();
}
// Wenige grosse Kristalle fliegen beim Treffer weg: [Winkel, Grösse]
const KRANZ = [[-2.75, 0.24], [-1.75, 0.19], [-0.65, 0.27]];

const Schneekugel = {
  idee: "Warmes Häuschen im Schneegestöber", shade: false,
  path(c, r, s) { const w = pendel(s), co = Math.cos(w) * r, si = Math.sin(w) * r; c.arc(0, 0, r, 0, TAU); c.closePath(); sockel(c, (x, y) => [x * co - y * si, x * si + y * co]); },
  draw(c, r, s) {
    const wirbel = s.hit >= 0 && s.hit < 1.5 ? Math.min(1, s.hit * 14 + 0.3, (1.5 - s.hit) * 1.2) : 0, p = (x, y) => [x * r, y * r];
    c.save(); c.rotate(pendel(s)); c.lineJoin = "round";
    let g = c.createLinearGradient(0, -r, 0, r * 0.45); g.addColorStop(0, "#5b35d5"); g.addColorStop(0.55, "#c65be0"); g.addColorStop(1, "#ffb09a"); circ(c, 0, 0, r); fuell(c, g);
    c.save(); c.clip(); schnee(c, r, s, wirbel, false);
    huegel(c, r, 0.6, 0.74, 0.8, 0.5, "#d9ccff"); tanne(c, r, -0.8, 0.4, 0.62); tanne(c, r, -0.57, 0.38, 0.95); tanne(c, r, 0.74, 0.38, 0.75); huegel(c, r, 0, 0.92, 1.3, 0.6, "#fff");
    c.save(); c.translate(r * 0.04, r * 0.42); haus(c, r); c.restore();
    huegel(c, r, 0, 1.06, 1.2, 0.6, "#eef4ff"); // Lichtschein aus dem Fenster auf dem Schnee
    c.save(); c.translate(-r * 0.12, r * 0.54); c.scale(1, 0.34); g = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.44); g.addColorStop(0, "#ffd23c"); g.addColorStop(0.5, "rgba(255,214,80,.75)"); g.addColorStop(1, "rgba(255,225,120,0)"); circ(c, 0, 0, r * 0.44); fuell(c, g); c.restore();
    if (wirbel) schnee(c, r, s, wirbel, true); c.restore(); c.restore();
    // Glas: heller Saum rundum, oben links ein durchgehender Reflexbogen
    circ(c, 0, 0, r * 0.915); c.lineWidth = r * 0.07; c.strokeStyle = "#a9e6ff"; c.stroke(); circ(c, 0, 0, r); stroke(c, r * 0.12);
    c.lineCap = "round"; c.beginPath(); c.arc(0, 0, r * 0.76, -2.85, -1.75); c.lineWidth = r * 0.12; c.strokeStyle = "#fff"; c.stroke();
    c.save(); c.rotate(pendel(s)); c.beginPath(); sockel(c, p); stroke(c, r * 0.12); fuell(c, "#e8304f");
    c.save(); c.clip(); c.fillStyle = GOLD; c.fillRect(-r, r * 0.92, 2 * r, r * 0.2); c.fillStyle = "#e39a1c"; c.fillRect(-r, r * 0.99, 2 * r, r * 0.1); c.beginPath(); c.moveTo(-r, r * 0.92); c.lineTo(r, r * 0.92); stroke(c, r * 0.045); c.restore();
    // Schneehaube auf der Sockelkante, unregelmässig getropft
    c.beginPath(); c.moveTo(...p(-0.74, 0.62)); c.quadraticCurveTo(...p(-0.7, 0.52), ...p(-0.6, 0.58)); c.quadraticCurveTo(...p(0, 0.74), ...p(0.6, 0.58)); c.quadraticCurveTo(...p(0.7, 0.52), ...p(0.74, 0.62));
    for (const [x, y, k] of [[0.52, 0.72, 0.86], [0.2, 0.76, 0.82], [-0.14, 0.77, 0.94], [-0.46, 0.73, 0.84], [-0.74, 0.62, 0.84]]) c.quadraticCurveTo(...p(x + 0.17, k), ...p(x, y)); c.closePath(); stroke(c, r * 0.09); fuell(c, "#fff");
    c.restore();
  },
  over(c, r, s) {
    const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return;
    const weg = 1 - (1 - u) ** 2, m = Math.min(1, 0.4 + u * 6, (1 - u) * 2.6);
    KRANZ.forEach(([w, z], i) => { const q = w + weg * 0.3, e = r * (0.88 + 0.22 * weg); kristall(c, Math.cos(q) * e, Math.sin(q) * e, r * z * m, u * 3 + i); });
  },
  trail(c, pts, r) {
    // Schneewehe: bauschige Ballen mit blauem Rand und weissem Kern, hinten zerstäubt sie
    const L = pts.filter(p => p.age < DAUER);
    for (const [rand, dy, col] of [[0.1, 0, "#5aa5ec"], [0, 0, "#b9e2ff"], [-0.05, -0.1, "#fff"]]) {
      c.beginPath();
      for (const p of L) { const u = p.age / DAUER, q = r * p.k * ((0.38 + 0.34 * hash(p.id)) * (1 - u) ** 0.8 + rand * (1 - u * 0.4)), x = p.x, y = p.y + r * ((hash(p.id * 3.3) - 0.5) * 0.75 * Math.min(1, u * 3) + dy); if (q <= 0) continue; c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); }
      fuell(c, col);
    }
    for (const p of L) { const u = p.age / DAUER; if (p.id % 5 || u > 0.95) continue; const sg = p.id % 2 ? 1 : -1; kristall(c, p.x, p.y + sg * r * (0.55 + 0.45 * u), r * (0.3 + 0.14 * hash(p.id)) * (1 - u * 0.5) * p.k, p.id + u * 4); }
  },
};
export const varianten = [Schneekugel];
