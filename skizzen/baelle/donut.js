// Donut: rosa Glasur, Streusel, Loch mit Creme
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const T = 0.45, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BUNT = ["#ffe14d", "#3fd0ff", "#ffffff", "#7be06a", "#8b5cf6"];
const treffer = s => (s.hit < 0.5 ? Math.sin(Math.min(1, s.hit / 0.5) ** 0.6 * Math.PI) : 0);
/** geschlossene Form aus Radius je Winkel */
function form(c, r, fn, n = 96) { for (let i = 0; i < n; i++) { const w = i / n * TAU, R = fn(w) * r; i ? c.lineTo(Math.cos(w) * R, Math.sin(w) * R) : c.moveTo(R, 0); } c.closePath(); }
const flaeche = (c, r, fn, col, rand, lw) => { c.beginPath(); form(c, r, fn); c.fillStyle = col; c.fill(); if (rand) { c.lineWidth = lw * r; c.strokeStyle = rand; c.lineJoin = "round"; c.stroke(); } };
function stab(c, x, y, rot, l, w, col, rand = "#c02a75") {
  const dx = Math.cos(rot) * l / 2, dy = Math.sin(rot) * l / 2; c.lineCap = "round";
  const zug = (b, f, o = 0) => { c.beginPath(); c.moveTo(x - dx, y - dy + o); c.lineTo(x + dx, y + dy + o); c.lineWidth = b; c.strokeStyle = f; c.stroke(); };
  zug(w * 1.55, rand, w * 0.18); zug(w, col);
}
// Licht auf dem Ring: bleibt oben links, dreht nicht mit
function licht(c, r, m = 0.63) {
  c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = r * 0.1;
  c.beginPath(); c.arc(0, 0, r * m * 1.17, 3.55, 4.35); c.stroke(); c.beginPath(); c.arc(0, 0, r * m * 1.17, 4.63, 4.66); c.stroke();
  c.strokeStyle = "rgba(120,10,80,.2)"; c.lineWidth = r * 0.15; c.beginPath(); c.arc(0, 0, r * 0.83, 0.1, 1.75); c.stroke();
}
const teig = (c, r) => { const g = c.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.05); g.addColorStop(0, "#ffce7a"); g.addColorStop(0.55, "#eda64c"); g.addColorStop(1, "#c97a2b"); c.fillStyle = g; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); };
function creme(c, r, R, puls = 0) {
  circ(c, 0, 0, r * (R + 0.09)); c.fillStyle = "#c97a2b"; c.fill();
  circ(c, 0, 0, r * (R + 0.03) * (1 + puls * 0.12)); c.fillStyle = "#fff6dc"; c.fill(); c.lineWidth = r * 0.045; c.strokeStyle = INK; c.stroke();
}
function flug(c, r, s, n, wie) {
  if (!(s.hit < 0.5)) return; const u = s.hit / 0.5, A = c.globalAlpha;
  c.globalAlpha = A * Math.min(1, (1 - u) * 2.2);
  for (let i = 0; i < n; i++) { const w = (i + hash(i) * 0.5) / n * TAU + s.a, d = r * (0.95 + (0.32 + 0.2 * hash(i + 9)) * (1 - (1 - u) ** 2.2)); wie(Math.cos(w) * d, Math.sin(w) * d + r * 0.3 * u * u, w + u * 7 * (i % 2 ? 1 : -1), 1 - u * 0.35, i); }
  c.globalAlpha = A;
}
/** Band aus einem Stück mit rundem Ende: breite(u), versatz(u, p) */
function band(c, pts, r, col, breite, versatz = () => 0) {
  const q = pts.filter(p => p.age < T && p.k > 0.01), n = q.length; if (n < 3) return;
  const li = [], re = []; q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, u = p.age / T, w = breite(u) * r * p.k / 2, o = versatz(u, p) * r * p.k; li.push([p.x + nx * (o + w), p.y + ny * (o + w)]); re.push([p.x + nx * (o - w), p.y + ny * (o - w)]); });
  c.beginPath(); [...li, ...re.reverse()].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill();
}
const jeder = (pts, n, fn) => { for (const p of pts) if (p.id % n === 0 && p.age < T && p.k > 0.01) fn(p, p.age / T); };

// ---------- A: der Klassiker ----------
const STREUSEL = Array.from({ length: 15 }, (_, i) => { const w = i / 15 * TAU + (hash(i) - 0.5) * 0.2, d = i % 2 ? 0.73 : 0.55; return [Math.cos(w) * d, Math.sin(w) * d, hash(i + 40) * TAU, BUNT[i % 5]]; });
const guss = w => 0.86 + 0.045 * Math.sin(w * 7) + 0.03 * Math.sin(w * 4 + 1);
const A = {
  idee: "Klassiker: Glasur, dicke Streusel, Cremeklecks", shade: 0.35,
  draw(c, r, s) {
    const h = treffer(s); c.save(); c.rotate(s.a); teig(c, r);
    flaeche(c, r, w => guss(w) + h * 0.05 * Math.sin(w * 7 + s.t * 20), "#ff6fb5", "#c02a75", 0.05);
    circ(c, 0, 0, r * 0.6); c.lineWidth = r * 0.2; c.strokeStyle = "#ff8fc8"; c.stroke(); c.restore();
    licht(c, r); c.save(); c.rotate(s.a);
    for (const [x, y, w, col] of STREUSEL) stab(c, x * r * (1 + h * 0.08), y * r * (1 + h * 0.08), w + h, r * 0.15, r * 0.095, col);
    creme(c, r, 0.27, h);
    c.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, w = u * TAU * 1.5; c.lineTo(Math.cos(w) * r * 0.19 * (1 - u), Math.sin(w) * r * 0.19 * (1 - u)); } c.lineWidth = r * 0.055; c.lineCap = "round"; c.strokeStyle = "#f0c988"; c.stroke();
    c.restore();
  },
  over(c, r, s) { flug(c, r, s, 9, (x, y, w, k, i) => { stab(c, x, y, w, r * 0.17 * k, r * 0.1 * k, BUNT[i % 5], INK); }); },
  trail(c, pts, r) {
    const G = c.globalAlpha; c.globalAlpha = G * 0.95; const b = u => 1.15 * (1 - u) ** 0.8 + 0.05, v = (u, p) => Math.sin(p.id * 0.55) * 0.13 * u;
    band(c, pts, r, "#c02a75", u => b(u) + 0.14, v); band(c, pts, r, "#ff6fb5", b, v); band(c, pts, r, "#ffb3da", u => b(u) * 0.22, (u, p) => v(u, p) + b(u) * 0.22);
    jeder(pts, 4, (p, u) => { if (u < 0.8) stab(c, p.x + (hash(p.id) - 0.5) * r * 0.5, p.y + (hash(p.id + 5) - 0.5) * r * 0.5 * (1 - u), hash(p.id) * 9, r * 0.17, r * 0.1 * (1 - u * 0.5), BUNT[(p.id >> 2) % 5]); });
    c.globalAlpha = G;
  },
};

// ---------- B: Donut-Kätzchen ----------
const ohren = (c, r, h) => { for (const d of [-1, 1]) { c.moveTo(d * r * 0.88, -r * 0.42); const x = d * r * (0.8 + h * 0.08), y = -r * (1.2 + h * 0.05); if (d < 0) { c.quadraticCurveTo(d * r * 0.98, -r * 0.9, x + d * r * 0.05, y); c.quadraticCurveTo(x - d * r * 0.03, y - r * 0.08, x - d * r * 0.1, y); c.quadraticCurveTo(d * r * 0.5, -r * 1.02, d * r * 0.18, -r * 0.93); } else { c.lineTo(d * r * 0.18, -r * 0.93); c.quadraticCurveTo(d * r * 0.5, -r * 1.02, x - d * r * 0.1, y); c.quadraticCurveTo(x - d * r * 0.03, y - r * 0.08, x + d * r * 0.05, y); c.quadraticCurveTo(d * r * 0.98, -r * 0.9, d * r * 0.88, -r * 0.42); } c.closePath(); } };
const B = {
  idee: "Naschkatze: Öhrchen aus Glasur, Gesicht aus Creme", shade: 0.25,
  path(c, r, s) { c.arc(0, 0, r, 0, TAU); c.closePath(); ohren(c, r, treffer(s)); },
  draw(c, r, s) {
    const h = treffer(s); c.save(); c.rotate(s.a); teig(c, r); c.restore();
    c.beginPath(); ohren(c, r, h); c.fillStyle = "#ff6fb5"; c.fill();
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * r * 0.77, -r * 1.08); c.lineTo(d * r * 0.8, -r * 0.76); c.lineTo(d * r * 0.5, -r * 0.94); c.closePath(); c.fillStyle = "#ffd0e8"; c.fill(); }
    c.save(); c.rotate(s.a); flaeche(c, r, w => 0.88 + 0.045 * Math.sin(w * 9) * (1 + h), "#ff6fb5", "#c02a75", 0.05); c.restore();
    licht(c, r, 0.68); c.save(); c.rotate(s.a);
    for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, d = r * (i % 2 ? 0.77 : 0.67); stab(c, Math.cos(w) * d, Math.sin(w) * d, w * 2.3 + h * 2, r * 0.13, r * 0.09, BUNT[i % 5]); }
    c.restore(); creme(c, r, 0.46, h * 0.5);
    // Gesicht bleibt aufrecht
    const v = Math.hypot(s.vx, s.vy) || 1, m = Math.min(1, v / 300), lx = (s.vx / v * m || Math.sin(s.t * 1.3) * 0.5) * r * 0.05, zu = s.hit < 0.28 || (s.t % 2.7 > 2.55), ly = -r * 0.05;
    c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK;
    for (const d of [-1, 1]) {
      const x = d * r * 0.2 + lx;
      if (zu) { c.beginPath(); c.moveTo(x - d * r * 0.08, ly - r * 0.08); c.lineTo(x + d * r * -0.01 + d * r * 0.06, ly); c.lineTo(x - d * r * 0.08, ly + r * 0.08); c.lineWidth = r * 0.06; c.stroke(); }
      else { c.beginPath(); c.ellipse(x, ly, r * 0.095, r * 0.125, 0, 0, TAU); c.fillStyle = INK; c.fill(); circ(c, x - r * 0.03, ly - r * 0.045, r * 0.042); c.fillStyle = "#fff"; c.fill(); }
      c.beginPath(); c.ellipse(d * r * 0.34 + lx * 0.5, r * 0.13, r * 0.075, r * 0.05, 0, 0, TAU); c.fillStyle = "#ff9ccb"; c.fill();
    }
    c.beginPath(); c.moveTo(lx - r * 0.12, r * 0.14); c.quadraticCurveTo(lx - r * 0.05, r * 0.24, lx, r * 0.14); c.quadraticCurveTo(lx + r * 0.05, r * 0.24, lx + r * 0.12, r * 0.14); c.lineWidth = r * 0.05; c.stroke();
    c.beginPath(); c.ellipse(lx, r * 0.12, r * 0.05, r * 0.035, 0, 0, TAU); c.fillStyle = "#f0408f"; c.fill();
  },
  over(c, r, s) { flug(c, r, s, 8, (x, y, w, k, i) => { stab(c, x, y, w, r * 0.17 * k, r * 0.1 * k, BUNT[i % 5], INK); }); },
  trail(c, pts, r) {
    const b = u => 0.42 * (1 - u) ** 0.7 + 0.03, G = c.globalAlpha; c.globalAlpha = G * 0.95;
    [["#ff6fb5", -0.36], ["#fff6dc", 0], ["#8fe3ff", 0.36]].forEach(([f, o]) => band(c, pts, r, f, b, (u, p) => o * (1 - u * 0.5) + Math.sin(p.id * 0.4) * 0.12 * u));
    c.globalAlpha = G;
    jeder(pts, 6, (p, u) => { // Pfotenabdruck
      c.globalAlpha = G * (1 - u); const q = r * 0.17; c.save(); c.translate(p.x, p.y); c.fillStyle = "#c02a75"; c.beginPath(); c.ellipse(0, q * 0.4, q * 0.85, q * 0.65, 0, 0, TAU); c.fill(); for (const k of [-1, 0, 1]) { circ(c, k * q * 0.8, -q * (0.55 + (k ? 0 : 0.3)), q * 0.36); c.fill(); } c.restore(); });
    c.globalAlpha = G;
  },
};

// ---------- C: angebissen und tropfend ----------
const BISS = [[-1.06, 1, 0.25], [-0.7, 0.93, 0.28], [-0.33, 1, 0.25]].map(([w, d, R]) => [Math.cos(w) * d, Math.sin(w) * d, R]);
const TROPF = [[1.25, 0.12], [1.72, 0.24], [2.2, 0.15], [3.5, 0.11], [3.95, 0.19]];
const biss = (w, extra = 0) => { let m = 9; for (const [x, y, R0] of BISS) { const R = R0 + extra, p = x * Math.cos(w) + y * Math.sin(w), q = x * x + y * y - p * p; if (p > 0 && q < R * R) m = Math.min(m, p - Math.sqrt(R * R - q)); } return m; };
const nase = (w, t, h) => TROPF.reduce((m, [a, l], i) => { const d = Math.abs(Math.atan2(Math.sin(w - a), Math.cos(w - a))); return Math.max(m, d < 0.19 ? (l * (1 + 0.14 * Math.sin(t * 3 + i * 2)) + h * 0.05) * (Math.cos(d / 0.19 * Math.PI) * 0.5 + 0.5) ** 0.42 : 0); }, 0);
const C = {
  idee: "Angebissen: Creme quillt heraus, Glasur tropft über den Rand", shade: 0.2,
  path(c, r, s) { const h = treffer(s); form(c, r, w => Math.min(biss(w), 1 + nase(w, s.t, h)), 180); },
  draw(c, r, s) {
    const h = treffer(s); c.save(); c.rotate(0); teig(c, r);
    // Creme-Rand am Biss, darunter Glasur
    c.beginPath(); for (let w = -1.45; w < 0.05; w += 0.03) { const d = Math.min(biss(w), 1.3); if (d < 1.02) c.lineTo(Math.cos(w) * d * r, Math.sin(w) * d * r); } c.lineJoin = "round"; c.lineWidth = r * (0.2 + h * 0.12); c.strokeStyle = "#fff1cd"; c.stroke();
    flaeche(c, r, w => Math.min(biss(w, 0.13 + h * 0.03), 0.86 + 0.03 * Math.sin(w * 8) + Math.min(1, nase(w, s.t, h) * 9) * 0.1 + nase(w, s.t, h)), "#ff5fae", "#c02a75", 0.05);
    c.restore();
    c.save(); c.rotate(-(s.a)); licht(c, r, 0.62); c.restore();
    for (let i = 0; i < 17; i++) { const w = i * 2.4 + 0.35, d = 0.47 + 0.27 * hash(i + 3), x = Math.cos(w) * d, y = Math.sin(w) * d; if (d > biss(Math.atan2(y, x), 0.24)) continue; const R = r * (0.055 + 0.03 * hash(i)); circ(c, x * r, y * r + R * 0.25, R * 1.3); c.fillStyle = "#c02a75"; c.fill(); circ(c, x * r, y * r, R * (1 + h * 0.3)); c.fillStyle = BUNT[i % 5]; c.fill(); }
    creme(c, r, 0.25, h); circ(c, -r * 0.07, -r * 0.08, r * 0.07); c.fillStyle = "#fff"; c.fill();
  },
  over(c, r, s) { flug(c, r, s, 9, (x, y, w, k, i) => { circ(c, x, y, r * (0.09 + 0.03 * (i % 2)) * k); c.fillStyle = i % 3 ? BUNT[i % 5] : "#fff1cd"; c.fill(); c.lineWidth = r * 0.04; c.strokeStyle = INK; c.stroke(); }); },
  trail(c, pts, r) {
    const G = c.globalAlpha, b = u => 0.95 * (1 - u) ** 0.9 + 0.06;
    const tropfen = (f, e) => jeder(pts, 4, (p, u) => { const l = r * (0.35 + u * 1.1) * (0.6 + 0.6 * hash(p.id)), w = r * (0.13 * (1 - u * 0.6) + e), y = p.y + r * b(u) * 0.35; c.strokeStyle = c.fillStyle = f; c.lineCap = "round"; c.lineWidth = w * 1.5; c.beginPath(); c.moveTo(p.x, y - r * 0.15); c.lineTo(p.x, y + l * 0.7); c.stroke(); circ(c, p.x, y + l * 0.7, w * 1.15); c.fill(); });
    tropfen("#c02a75", 0.05); band(c, pts, r, "#c02a75", u => b(u) + 0.14); tropfen("#ff5fae", 0); band(c, pts, r, "#ff5fae", b); band(c, pts, r, "#ffb3da", u => b(u) * 0.2, u => b(u) * 0.24); c.globalAlpha = G;
  },
};
// C dreht als Ganzes (Biss und Tropfen wandern mit)
{ const p = C.path, d = C.draw; C.path = (c, r, s) => { c.rotate(s.a); p(c, r, s); c.rotate(-s.a); }; C.draw = (c, r, s) => { c.save(); c.rotate(s.a); d(c, r, s); c.restore(); }; }
export const varianten = [A, B, C];
