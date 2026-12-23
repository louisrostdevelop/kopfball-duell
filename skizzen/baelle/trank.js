// Zaubertrank: runder Glaskolben, zwei schwappende Farben, darin schläft ein Leuchtstern
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const T = 0.45, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// je Trank: Oberkante, oben, Grenze, unten
const PINK = ["#ffd0ea", "#ff5fae", "#c26bff", "#6a35ee"], GRUEN = ["#f3ffc2", "#a6f04a", "#3fdca0", "#0f9f8c"];
const wucht = s => (s.hit < 0.7 ? Math.exp(-s.hit * 5) : 0);
const kippen = s => Math.max(-0.35, Math.min(0.35, -s.vx * 0.0006)) + 0.08 * Math.sin(s.t * 2.3) + wucht(s) * 0.3 * Math.sin(s.hit * 26);
const rand = (c, b, col = INK) => { c.lineWidth = b; c.strokeStyle = col; c.lineJoin = c.lineCap = "round"; c.stroke(); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
const bogen = (c, d, von, bis, b, col) => { c.beginPath(); c.arc(0, 0, d, von, bis); rand(c, b, col); };
const stern = (c, x, y, q, rot = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU - Math.PI / 2 + rot, d = i % 2 ? q * 0.48 : q; c.lineTo(x + Math.cos(w) * d, y + Math.sin(w) * d); } c.closePath(); };
function blase(c, x, y, q, col, kante = INK) { circ(c, x, y, q); fuell(c, col); rand(c, q * 0.2, kante); circ(c, x - q * 0.34, y - q * 0.36, q * 0.24); fuell(c, "#fff"); }

// Hals zeigt nach oben, solange a = 0
const HALS = 0.27, BR = 0.93, BY = 0.07;
/** Glas aus einem Stück: Bauch, Kehle, Hals; e = nach innen versetzt */
function glas(c, r, e = 0) {
  const R = (BR - e) * r, h = (HALS - e) * r, b = 0.52, x = Math.sin(b) * R, y = BY * r - Math.cos(b) * R;
  c.moveTo(x, y); c.arc(0, BY * r, R, b - Math.PI / 2, 1.5 * Math.PI - b); c.quadraticCurveTo(-h, y - r * 0.08, -h, -r * 0.99); c.lineTo(-h, -r * 1.1); c.lineTo(h, -r * 1.1); c.lineTo(h, -r * 0.99); c.quadraticCurveTo(h, y - r * 0.08, x, y); c.closePath();
}
const lippe = (c, r) => c.roundRect(-r * 0.41, -r * 1.11, r * 0.82, r * 0.14, r * 0.07);
const korken = (c, r, s) => c.roundRect(-r * 0.27, -r * (1.36 + wucht(s) * 0.2), r * 0.54, r * 0.38, r * 0.11);

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hex = (h, i) => parseInt(h.slice(i, i + 2), 16), misch = (a, b, u) => `rgb(${[1, 3, 5].map(i => Math.round(hex(a, i) + (hex(b, i) - hex(a, i)) * u))})`;
/** Flüssigkeit ab Höhe y0 (in r); beim Treffer schwappt die Oberfläche hoch */
function saft(c, r, s, y0, kipp, ph) {
  const w = wucht(s), a = 0.045 + w * 0.13; c.beginPath(); c.moveTo(-r * 1.5, r * 1.5);
  for (let i = 0; i <= 16; i++) { const x = (i / 8 - 1) * 1.5; c.lineTo(x * r, (y0 - w * 0.06 + x * kipp + a * Math.sin(x * 4.2 + s.t * 5 + ph)) * r); }
  c.lineTo(r * 1.5, r * 1.5); c.closePath();
}
function trank(c, r, s, f) { const k = kippen(s); [[-0.5, k, 0], [-0.41, k, 0], [0.24, -k * 0.5, 2], [0.33, -k * 0.5, 2]].forEach((p, i) => { saft(c, r, s, ...p); fuell(c, f[i]); }); }
/** Farbwechsel: Grün läuft als Welle vom Aufprallpunkt durch die Flüssigkeit, später färbt alles zusammen zurück */
function farben(c, r, s) {
  const u = s.hit / 0.24; if (u >= 1) { const z = klemm((s.hit - 0.42) / 0.2); trank(c, r, s, z < 1 ? GRUEN.map((g, i) => misch(g, PINK[i], z)) : PINK); return; }
  trank(c, r, s, PINK); const v = Math.hypot(s.vx, s.vy) || 1, x = -s.vx / v * r * 0.9, y = (v > 1 ? -s.vy / v : 1) * r * 0.9, R = 2.2 * r * u ** 0.8;
  c.save(); saft(c, r, s, -0.5, kippen(s), 0); c.clip(); circ(c, x, y, R); rand(c, r * 0.34, "rgba(255,246,150,.55)"); c.save(); c.clip(); trank(c, r, s, GRUEN); c.restore(); rand(c, r * 0.09, "#fbffd8"); c.restore();
}
/** Leuchtstern in der Mitte: schläft, beim Treffer wacht er auf */
function leuchtstern(c, r, s) {
  const wach = klemm((0.62 - s.hit) * 8), q = r * (0.4 + 0.015 * Math.sin(s.t * 3) + wucht(s) * 0.1), y = r * (0.14 + 0.025 * Math.sin(s.t * 2)), g = c.createRadialGradient(0, y, 0, 0, y, r * 0.78);
  g.addColorStop(0, "rgba(255,250,190,.95)"); g.addColorStop(0.45, "rgba(255,240,170,.5)"); g.addColorStop(1, "rgba(255,240,170,0)"); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
  c.save(); c.translate(0, y); c.rotate(Math.sin(s.t * 1.5) * 0.12 + wucht(s) * 0.3 * Math.sin(s.hit * 30)); stern(c, 0, 0, q); rand(c, r * 0.17); rand(c, r * 0.07, "#ffe04d"); fuell(c, "#ffe04d");
  for (const d of [-1, 1]) { if (wach > 0.3) { c.beginPath(); c.ellipse(d * q * 0.23, 0, q * 0.11, q * 0.17 * wach, 0, 0, TAU); fuell(c, INK); circ(c, d * q * 0.23 - q * 0.04, -q * 0.06, q * 0.045); fuell(c, "#fff"); } else { c.beginPath(); c.arc(d * q * 0.24, -q * 0.03, q * 0.12, 0.2, Math.PI - 0.2); rand(c, q * 0.075); } }
  if (wach > 0.3) { circ(c, 0, q * 0.26, q * 0.085); fuell(c, INK); } else { c.beginPath(); c.arc(0, q * 0.16, q * 0.1, 0.3, Math.PI - 0.3); rand(c, q * 0.07); }
  c.restore();
}

const zaubertrank = {
  idee: "Schwappkolben: im Trank schläft ein Stern, der Treffer weckt ihn", shade: false, wobble: true,
  path(c, r, s) { c.save(); c.rotate(s.a); glas(c, r); lippe(c, r); korken(c, r, s); c.restore(); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a); c.beginPath(); glas(c, r); fuell(c, "#5aa9dc"); c.restore();
    c.save(); c.rotate(s.a); c.beginPath(); glas(c, r, 0.1); c.restore(); c.save(); c.clip(); c.fillStyle = "#a9dcf5"; c.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
    farben(c, r, s);
    for (let i = 0; i < 5; i++) { const u = (s.t * (0.4 + 0.1 * i) + i * 0.37) % 1, q = r * [0.1, 0.07, 0.045][i % 3] * Math.min(1, u * 5, (1 - u) * 6); blase(c, ([-0.5, 0.42, -0.12, 0.6, 0.16][i] + 0.04 * Math.sin(s.t * 5 + i)) * r, (0.75 - u * 1.05) * r, q, "rgba(255,255,255,.35)", "rgba(255,255,255,.95)"); }
    leuchtstern(c, r, s);
    c.restore();
    c.save(); c.rotate(s.a); c.beginPath(); glas(c, r); rand(c, r * 0.1);
    c.beginPath(); korken(c, r, s); fuell(c, "#dd9a52"); rand(c, r * 0.09); stern(c, 0, -r * (1.22 + wucht(s) * 0.2), r * 0.09); fuell(c, "#fff0a8");
    c.beginPath(); lippe(c, r); fuell(c, "#d8f3ff"); rand(c, r * 0.09); c.beginPath(); c.roundRect(-r * 0.32, -r * 1.07, r * 0.3, r * 0.05, r * 0.025); fuell(c, "#fff"); c.restore();
    bogen(c, r * 0.72, 3.5, 4.2, r * 0.11, "#fff"); bogen(c, r * 0.72, 4.48, 4.5, r * 0.11, "#fff"); bogen(c, r * 0.76, 0.4, 1.1, r * 0.06, "rgba(255,255,255,.45)");
  },
  over(c, r, s) { // Blubbern schießt aus dem Hals
    if (!(s.hit < 0.5)) return; const u = s.hit / 0.5;
    for (let i = 0; i < 7; i++) { const w = s.a - Math.PI / 2 + (i / 6 - 0.5) * 1.5, d = r * (1.15 + (0.35 + 0.45 * hash(i + 5)) * (1 - (1 - u) ** 2.5)), q = r * [0.15, 0.1, 0.07][i % 3] * Math.min(1, u * 6, (1 - u) * 2.2); blase(c, Math.cos(w) * d, Math.sin(w) * d - r * 0.2 * u * u, q, ["#a6f04a", "#3fdca0", "#fff"][i % 3]); }
  },
  trail(c, pts, r, t) {
    for (const p of pts) {
      const u = p.age / T; if (p.id % 3 || u >= 1 || p.k <= 0.01) continue; const n = p.id / 3, x = p.x + Math.sin(t * 6 + p.id) * r * 0.07, y = p.y + ([-0.35, 0.3, 0][n % 3] - u * 0.6) * r, k = p.k * Math.min(1, (1 - u) * 1.8) * klemm(Math.hypot(x - pts[0].x, y - pts[0].y) / r / 0.4 - 4.3); if (k < 0.3) continue; // am Kolben erst ganz frei zeigen
     
      if (n % 4 === 3) { stern(c, x, y, r * 0.3 * k, t * 2 + n); rand(c, r * 0.12 * k); fuell(c, "#fff6a8"); } else blase(c, x, y, r * [0.36, 0.25, 0.16][n % 3] * k, n % 2 ? "#ff7fc0" : "#a77bff");
    }
  },
};
export const varianten = [zaubertrank];
