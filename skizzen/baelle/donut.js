// Donut: Naschkatze mit rosa Glasur, Öhrchen, dicken Streuseln und Cremegesicht
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const T = 0.45, BUNT = ["#ffe14d", "#3fd0ff", "#ffffff", "#7be06a", "#8b5cf6"], ROSA = "#ff6fb5", BEERE = "#b8206c";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Nachwippen der Ohren nach dem Treffer, -1..1 */
const wippe = s => (s.hit < 0.6 ? Math.exp(-s.hit * 5) * Math.sin(s.hit * 24) : 0);

// Ohr rechts vom Ring zur Spitze und zurück: Start, dann je Stützpunkt und Endpunkt
const OHR = [[0.86, -0.51], [0.9, -0.82], [0.83, -1.08], [0.77, -1.18], [0.65, -1.12], [0.44, -1.03], [0.26, -0.966]];
/** Punkte des Ohrs auf Seite d, auf Größe k gebracht; die Spitze wippt und bleibt im Flug zurück */
function ohr(r, s, d, k) {
  const w = wippe(s), zug = Math.max(-0.07, Math.min(0.07, -s.vx * 0.00014));
  return OHR.map(([x, y], i) => { const o = i > 1 && i < 5 ? 1 : 0; return [(d * (0.62 + (x - 0.62) * k + o * w * 0.1) + o * zug) * r, (-0.8 + (y + 0.8) * k + o * w * 0.13) * r]; });
}
const kurve = (c, p) => { for (let i = 1; i < p.length; i += 2) c.quadraticCurveTo(...p[i], ...p[i + 1]); };
/** Umriss aus einem Zug: Ring unten herum, linkes Ohr, rechtes Ohr */
function umriss(c, r, s) { const li = ohr(r, s, -1, 1), re = ohr(r, s, 1, 1).reverse(); c.arc(0, 0, r, -0.535, Math.PI + 0.535); kurve(c, li); c.arc(0, 0, r, -1.84, -1.3); kurve(c, re); c.closePath(); }
/** Glasur der Ohren, Fuß steckt im Ring; gleicher Umlaufsinn wie die Glasur */
function ohrGlasur(c, r, s) { for (const d of [-1, 1]) { const p = ohr(r, s, d, 0.78), f = [[d * r * 0.12, -r * 0.74], [d * r * 0.8, -r * 0.2]]; if (d > 0) { p.reverse(); f.reverse(); } c.moveTo(...p[0]); kurve(c, p); for (const q of f) c.lineTo(...q); c.closePath(); } }
/** Glasurrand: neun weiche Wellen und ein Tropfen */
function glasur(c, r, s) {
  const n = 18, w = wippe(s), p = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + s.a + Math.PI / 2, d = r * ((i % 2 ? 0.73 : 0.88) + w * (i % 2 ? -0.03 : 0.03)); return [Math.cos(a) * d, Math.sin(a) * d - r * 0.03]; });
  const m = i => { const a = p[i % n], b = p[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  c.moveTo(...m(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(...p[i % n], ...m(i)); c.closePath();
  const a = s.a + 1.92, d = r * (0.79 + w * 0.05), x = Math.cos(a), y = Math.sin(a); c.moveTo(x * d + x * r * 0.17, y * d + y * r * 0.17); c.ellipse(x * d, y * d, r * 0.17, r * 0.085, a, 0, TAU); c.closePath();
}
function streusel(c, x, y, rot, l, col, rand) {
  const dx = Math.cos(rot) * l * 0.32, dy = Math.sin(rot) * l * 0.32; c.lineCap = "round"; c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x + dx, y + dy);
  c.lineWidth = l * 0.86; c.strokeStyle = rand; c.stroke(); c.lineWidth = l * 0.56; c.strokeStyle = col; c.stroke();
}
const bogen = (c, d, von, bis, b, col) => { c.beginPath(); c.arc(0, 0, d, von, bis); c.lineCap = "round"; c.lineWidth = b; c.strokeStyle = col; c.stroke(); };
function gesicht(c, r, s) {
  const v = Math.hypot(s.vx, s.vy), m = Math.min(1, v / 300), lx = (v > 60 ? s.vx / v * m : Math.sin(s.t * 1.3) * 0.6) * r * 0.05, ly = -r * 0.07, zu = s.hit < 0.28 || (s.hit > 0.6 && s.t % 2.7 > 2.57);
  c.lineCap = c.lineJoin = "round"; c.strokeStyle = INK;
  for (const d of [-1, 1]) {
    const x = d * r * 0.225 + lx;
    c.beginPath(); c.ellipse(d * r * 0.375 + lx * 0.4, r * 0.15, r * 0.085, r * 0.06, 0, 0, TAU); c.fillStyle = "#ff8fc4"; c.fill();
    if (zu) { c.beginPath(); c.moveTo(x + d * r * 0.1, ly - r * 0.1); c.lineTo(x - d * r * 0.07, ly); c.lineTo(x + d * r * 0.1, ly + r * 0.1); c.lineWidth = r * 0.08; c.stroke(); }
    else { c.beginPath(); c.ellipse(x, ly, r * 0.125, r * 0.165, 0, 0, TAU); c.fillStyle = INK; c.fill(); circ(c, x - r * 0.035, ly - r * 0.065, r * 0.055); c.fillStyle = "#fff"; c.fill(); }
  }
  c.beginPath(); c.moveTo(lx - r * 0.15, r * 0.17); c.quadraticCurveTo(lx - r * 0.07, r * 0.31, lx, r * 0.17); c.quadraticCurveTo(lx + r * 0.07, r * 0.31, lx + r * 0.15, r * 0.17); c.lineWidth = r * 0.07; c.stroke();
  c.beginPath(); c.ellipse(lx, r * 0.14, r * 0.065, r * 0.045, 0, 0, TAU); c.fillStyle = "#f0408f"; c.fill();
}
/** Band aus einem Stück, läuft spitz aus: Breite und Versatz quer zur Bahn in r */
function band(c, pts, r, col, breite, versatz) {
  const q = pts.filter(p => p.age < T && p.k > 0.01), n = q.length, li = [], re = []; if (n < 3) return;
  q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = (a.y - b.y) / d, ny = (b.x - a.x) / d, u = p.age / T, w = breite * (1 - u) ** 0.7 * r * p.k / 2, o = (versatz * (1 - u * 0.6) + Math.sin(p.id * 0.4) * 0.12 * u) * r * p.k; li.push([p.x + nx * (o + w), p.y + ny * (o + w)]); re.push([p.x + nx * (o - w), p.y + ny * (o - w)]); });
  c.beginPath(); for (const p of li.concat(re.reverse())) c.lineTo(...p); c.closePath(); c.fillStyle = col; c.fill();
}

const donut = {
  idee: "Naschkatze: Öhrchen aus Glasur, Gesicht aus Creme", shade: 0.22, wobble: true,
  path: umriss,
  draw(c, r, s) {
    c.fillStyle = "#e39a40"; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); bogen(c, r * 0.93, 0, TAU, r * 0.06, "#ffd389");
    // Rand zuerst, dann beide Flächen: Glasur und Ohren verschmelzen zu einer Form
    c.beginPath(); ohrGlasur(c, r, s); glasur(c, r, s); c.lineJoin = "round"; c.lineWidth = r * 0.13; c.strokeStyle = BEERE; c.stroke(); c.fillStyle = ROSA; c.fill();
    for (const d of [-1, 1]) { const [x, y] = ohr(r, s, d, 0.5)[3]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(d * r * 0.8, -r * 0.85, d * r * 0.76, -r * 0.7); c.quadraticCurveTo(d * r * 0.66, -r * 0.82, d * r * 0.52, -r * 0.86); c.closePath(); c.fillStyle = c.strokeStyle = "#d92878"; c.lineWidth = r * 0.07; c.stroke(); c.fill(); }
    bogen(c, r * 0.73, 0.3, 1.9, r * 0.13, "rgba(150,10,90,.22)");
    bogen(c, r * 0.79, 3.6, 4.2, r * 0.07, "#fff"); bogen(c, r * 0.79, 4.45, 4.47, r * 0.07, "#fff");
    const h = wippe(s); for (let i = 0; i < 9; i++) { const w = (i + 0.3 * hash(i)) / 9 * TAU + s.a, d = r * (0.7 + h * 0.05 * (i % 2 ? 1 : -1)); streusel(c, Math.cos(w) * d, Math.sin(w) * d - r * 0.02, w + 0.5 + hash(i + 4) * 2 + h, r * 0.19, BUNT[i % 5], BEERE); }
    circ(c, 0, 0, r * 0.54); c.fillStyle = "#fff6dc"; c.fill(); c.lineWidth = r * 0.06; c.strokeStyle = INK; c.stroke(); gesicht(c, r, s);
    c.beginPath(); umriss(c, r, s); c.lineWidth = r * 0.09; c.strokeStyle = INK; c.stroke();
  },
  over(c, r, s) { // Streusel springen aus der Glasur und schrumpfen im Flug
    if (!(s.hit < 0.5)) return; const u = s.hit / 0.5;
    for (let i = 0; i < 9; i++) { const w = (i + 0.6 * hash(i + 2)) / 9 * TAU + s.a, d = r * (0.75 + (0.5 + 0.4 * hash(i + 9)) * (1 - (1 - u) ** 7)); streusel(c, Math.cos(w) * d, Math.sin(w) * d - r * (0.5 * u - 0.9 * u * u), w + (i % 2 ? 1 : -1) * (0.6 + u * 8), r * 0.23 * Math.min(1, 0.5 + u * 4, (1 - u) * 2.5), BUNT[i % 5], INK); }
  },
  trail(c, pts, r) {
    const G = c.globalAlpha; band(c, pts, r, BEERE, 1.28, 0); band(c, pts, r, ROSA, 0.4, -0.37); band(c, pts, r, "#fff6dc", 0.4, 0); band(c, pts, r, "#8fe3ff", 0.4, 0.37);
    c.fillStyle = BEERE;
    for (const p of pts) if (p.id % 6 === 0 && p.age < T && p.k > 0.01) { // Pfotenabdruck
      const u = p.age / T, q = r * 0.2 * (1 - u * 0.6); c.globalAlpha = G * p.k * Math.min(1, (1 - u) * 2); c.beginPath(); c.ellipse(p.x, p.y + q * 0.4, q * 0.85, q * 0.65, 0, 0, TAU); c.fill();
      for (const k of [-1, 0, 1]) { circ(c, p.x + k * q * 0.85, p.y - q * (k ? 0.5 : 0.85), q * 0.36); c.fill(); }
    }
    c.globalAlpha = G;
  },
};
export const varianten = [donut];
