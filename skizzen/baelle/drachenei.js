// Drachenei: geschuppte, leuchtende Schale mit Riss, ein Drachenbaby schaut heraus
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";
const T = 0.45, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const auf = s => (s.hit < 0.5 ? Math.sin((s.hit / 0.5) ** 0.55 * Math.PI) : 0);
const blinzelt = s => s.hit > 0.6 && s.t % 2.9 > 2.76;
const blick = s => { const v = Math.hypot(s.vx, s.vy); return v > 80 ? [s.vx / v * Math.min(1, v / 350), s.vy / v * Math.min(1, v / 350)] : [Math.sin(s.t * 1.4), Math.sin(s.t * 0.9 + 1) * 0.4]; };
const rand = (c, r, w = 0.05) => { c.lineWidth = r * w; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); };
function auge(c, x, y, R, [lx, ly], h, zu) {
  if (zu) { c.beginPath(); c.arc(x, y - R * 0.2, R * 0.8, 0.3, Math.PI - 0.3); c.lineWidth = R * 0.32; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); return; }
  R *= 1 + h * 0.18; c.beginPath(); c.ellipse(x, y, R * 0.92, R * 1.08, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); rand(c, R, 0.24);
  const px = x + lx * R * 0.25, py = y + ly * R * 0.25 + R * 0.05; circ(c, px, py, R * (0.68 - h * 0.12)); c.fillStyle = INK; c.fill(); circ(c, px - R * 0.22, py - R * 0.26, R * 0.24); c.fillStyle = "#fff"; c.fill();
}
/** Babykopf, Mitte 0/0, Breite etwa 2 R */
function baby(c, R, s, col = "#4fd98a", horn = "#ffd24a") {
  const h = auf(s), L = blick(s), zu = blinzelt(s), dk = shade(col, -0.35);
  for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(d * R * 0.72, -R * 0.2); c.lineTo(d * R * 1.22, -R * (0.5 + h * 0.2)); c.quadraticCurveTo(d * R * 1.02, -R * 0.1, d * R * 1.14, R * 0.16); c.lineTo(d * R * 0.8, R * 0.25); c.closePath(); c.fillStyle = "#ff9d5c"; c.fill(); rand(c, R, 0.09);
    c.beginPath(); c.moveTo(d * R * 0.2, -R * 0.65); c.quadraticCurveTo(d * R * 0.34, -R * 1.05, d * R * 0.62, -R * 1.12); c.quadraticCurveTo(d * R * 0.62, -R * 0.8, d * R * 0.62, -R * 0.5); c.closePath(); c.fillStyle = horn; c.fill(); rand(c, R, 0.09);
  }
  c.beginPath(); c.moveTo(-R * 0.86, -R * 0.1); c.bezierCurveTo(-R * 0.86, -R * 0.95, R * 0.86, -R * 0.95, R * 0.86, -R * 0.1); c.bezierCurveTo(R * 0.95, R * 0.85, -R * 0.95, R * 0.85, -R * 0.86, -R * 0.1); c.fillStyle = col; c.fill(); rand(c, R, 0.1);
  c.beginPath(); c.ellipse(0, R * 0.36, R * 0.52, R * 0.25, 0, 0, TAU); c.fillStyle = shade(col, 0.5); c.fill();
  for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * R * 0.14, R * 0.25, R * 0.05, R * 0.075, 0, 0, TAU); c.fillStyle = dk; c.fill(); c.beginPath(); c.ellipse(d * R * 0.66, R * 0.2, R * 0.13, R * 0.09, 0, 0, TAU); c.fillStyle = "#ff8f9f"; c.fill(); auge(c, d * R * 0.38, -R * 0.14, R * 0.29, L, h, zu); }
  if (h > 0.25) { c.beginPath(); c.ellipse(0, R * 0.46, R * 0.12, R * 0.12 * h, 0, 0, TAU); c.fillStyle = "#a3264a"; c.fill(); }
  else { c.beginPath(); c.arc(0, R * 0.32, R * 0.2, 0.5, Math.PI - 0.5); c.lineWidth = R * 0.08; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); }
}
// eine Schuppe: Spitze zeigt nach +y
function schuppe(c, x, y, R, rot, col, dunkel) {
  c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(-R, -R * 0.6); c.quadraticCurveTo(-R, R * 0.55, 0, R); c.quadraticCurveTo(R, R * 0.55, R, -R * 0.6); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = R * 0.17; c.lineJoin = "round"; c.strokeStyle = dunkel; c.stroke();
  c.beginPath(); c.moveTo(-R * 0.62, R * 0.02); c.quadraticCurveTo(-R * 0.45, R * 0.46, -R * 0.05, R * 0.68); c.lineWidth = R * 0.17; c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.5)"; c.stroke(); c.restore();
}
function reihen(c, r, R, hell, dkl, dunkel) {
  c.fillStyle = dunkel; c.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
  for (let j = 5; j >= -5; j--) for (let i = -4; i <= 4; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * R * 1.85, y = j * R * 1.12; if (x * x + y * y > (1.1 + R) ** 2) continue; const n = hash(i * 7 + j * 31); schuppe(c, x * r, y * r, R * r, 0, n > 0.72 ? hell : n < 0.25 ? dkl[1] : dkl[0], dunkel); }
}
const glanz = (c, r) => { c.beginPath(); c.ellipse(-r * 0.52, -r * 0.62, r * 0.19, r * 0.09, -0.75, 0, TAU); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(); };
function scherbe(c, x, y, q, w, col) { c.save(); c.translate(x, y); c.rotate(w); c.beginPath(); c.moveTo(-q, q * 0.6); c.lineTo(-q * 0.3, -q); c.lineTo(q, -q * 0.1); c.lineTo(q * 0.4, q * 0.8); c.closePath(); c.fillStyle = col; c.fill(); rand(c, q, 0.36); c.restore(); }
function splitter(c, r, s, n, col) { if (!(s.hit < 0.5)) return; const u = s.hit / 0.5, G = c.globalAlpha; c.globalAlpha = G * Math.min(1, (1 - u) * 2.5); for (let i = 0; i < n; i++) { const w = s.a + (i + 0.3 * hash(i)) / n * TAU, d = r * (1 + 0.4 * (1 - (1 - u) ** 2)); scherbe(c, Math.cos(w) * d, Math.sin(w) * d + r * 0.3 * u * u, r * 0.12 * (1 - u * 0.3), w + u * 6, col[i % col.length]); } c.globalAlpha = G; }
const jeder = (pts, n, fn) => { for (const p of pts) if (p.id % n === 0 && p.age < T && p.k > 0.01) fn(p, p.age / T); };
function funke(c, x, y, q, col, spitz = 0.22) { c.beginPath(); for (let i = 0; i < 8; i++) { const w = i / 8 * TAU - Math.PI / 2, d = i % 2 ? q * spitz * 1.4 : q; c.lineTo(x + Math.cos(w) * d, y + Math.sin(w) * d); } c.closePath(); c.fillStyle = col; c.fill(); }
/** kleine Flamme, Spitze zeigt in Richtung w */
function flamme(c, x, y, q, w, f) { c.save(); c.translate(x, y); c.rotate(w); for (const [k, col] of f) { c.beginPath(); c.moveTo(q * 1.9 * k, 0); c.quadraticCurveTo(q * 0.7 * k, -q * 0.95 * k, -q * 0.3 * k, -q * 0.8 * k); c.arc(-q * 0.2 * k, 0, q * 0.8 * k, -Math.PI / 2, Math.PI / 2, true); c.quadraticCurveTo(q * 0.7 * k, q * 0.95 * k, q * 1.9 * k, 0); c.fillStyle = col; c.fill(); } c.restore(); }
const FEUER = [[1, "#ff5a1f"], [0.68, "#ffb01f"], [0.36, "#fff3a8"]];

// ---------- A: Guckloch ----------
const LOCH = Array.from({ length: 18 }, (_, i) => [i / 18 * TAU, (i % 2 ? 0.55 : 0.69) + (hash(i + 5) - 0.5) * 0.08]);
const loch = (c, r, g) => { c.beginPath(); LOCH.forEach(([w, d]) => c.lineTo(Math.cos(w) * d * r * g, Math.sin(w) * d * r * g)); c.closePath(); };
const A = {
  idee: "Guckloch: Baby schaut durch die aufgeplatzte Schale", shade: 0.4,
  draw(c, r, s) {
    const h = auf(s), g = 1 + h * 0.13, pu = 0.5 + 0.5 * Math.sin(s.t * 3);
    c.save(); c.rotate(s.a); c.fillStyle = "#3a1170"; c.fillRect(-r, -r, 2 * r, 2 * r);
    // Schuppenkränze, von außen nach innen gelegt
    [[1.06, 14, 0.25], [0.86, 14, 0.22], [0.69, 14, 0.19]].forEach(([d, n, R], k) => { for (let i = 0; i < n; i++) { const w = (i + (k % 2) * 0.5) / n * TAU; schuppe(c, Math.cos(w) * d * r * (1 + h * 0.09), Math.sin(w) * d * r * (1 + h * 0.09), R * r, w - Math.PI / 2, ["#6d35d8", "#8a4df0", "#ab74ff"][k], "#34107a"); } });
    // Risse, die vom Loch ausgehen
    c.lineCap = c.lineJoin = "round"; for (const [f, b] of [["#34107a", 0.13], [h > 0.2 ? "#fff6b8" : "#ffc93d", 0.06 + 0.02 * pu]]) { c.strokeStyle = f; c.lineWidth = b * r; for (const w of [0.7, 2.75, 4.75]) { c.beginPath(); [[0.6, 0], [0.74, 0.1], [0.83, -0.06], [0.97, 0.06]].forEach(([d, o]) => c.lineTo(Math.cos(w + o) * d * r, Math.sin(w + o) * d * r)); c.stroke(); } }
    loch(c, r, g); c.lineWidth = r * 0.17; c.strokeStyle = "#34107a"; c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = pu > 0 && h > 0.2 ? "#fff6b8" : "#ffd24a"; c.stroke();
    const q = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 0.7); q.addColorStop(0, "#ffb01f"); q.addColorStop(1, "#b3401a"); loch(c, r, g); c.fillStyle = q; c.fill(); loch(c, r, g); c.clip(); c.rotate(-s.a);
    c.translate(0, r * (0.06 - 0.05 * h + 0.015 * Math.sin(s.t * 2.5))); baby(c, r * 0.57 * (1 + h * 0.06), s); c.restore(); glanz(c, r);
  },
  over(c, r, s) { splitter(c, r, s, 7, ["#8a4df0", "#ab74ff", "#ffd24a"]); },
  trail(c, pts, r, t) {
    const G = c.globalAlpha;
    jeder(pts, 2, (p, u) => { const h = hash(p.id), x = p.x + (h - 0.5) * r * 1.3, y = p.y + (hash(p.id + 3) - 0.5) * r * 1.2 - u * u * r * 1.1, q = r * (0.46 - 0.28 * u) * (0.7 + 0.5 * h); c.globalAlpha = G * p.k * Math.min(1, (1 - u) * 2); if (p.id % 4) funke(c, x, y, q * 1.05, h > 0.5 ? "#ffd24a" : "#ff8a1f"); else flamme(c, x, y, q * 0.85, -Math.PI / 2 + Math.sin(t * 9 + p.id) * 0.3, FEUER); }); c.globalAlpha = G;
  },
};

// ---------- B: Eierschale als Hut ----------
const zack = (c, r, y, ab, versatz) => { for (let i = 0; i <= 8; i++) c.lineTo((i / 4 - 1) * r * 1.06, y * r + (((i + versatz) % 2) ? -1 : 1) * r * 0.1 + ab * r * ((i - 4) / 4) ** 2); };
const HUB = h => 0.02 + h * 0.23;
const B = {
  idee: "Schalenhut: Baby mit Flügelchen sitzt im Ei", shade: 0.3,
  path(c, r, s) { const y = -HUB(auf(s)) * r; c.arc(0, 0, r, 0, TAU); c.closePath(); c.moveTo(r, y); c.arc(0, y, r, 0, TAU); c.closePath(); },
  under(c, r, s) {
    const h = auf(s), f = Math.sin(s.t * 9) * 0.13 + h * 0.35;
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.translate(r * 0.85, -r * 0.1); c.rotate(-f); c.beginPath(); c.moveTo(-r * 0.1, -r * 0.12); c.quadraticCurveTo(r * 0.2, -r * 0.55, r * 0.46, -r * 0.55); c.quadraticCurveTo(r * 0.36, -r * 0.3, r * 0.48, -r * 0.12); c.quadraticCurveTo(r * 0.3, -r * 0.1, r * 0.31, r * 0.13); c.quadraticCurveTo(r * 0.15, r * 0.05, -r * 0.1, r * 0.25); c.closePath(); c.lineJoin = "round"; c.lineWidth = r * 0.26; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = r * 0.1; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#ff8a4c"; c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.36, -r * 0.4); c.lineWidth = r * 0.05; c.strokeStyle = "#d4572a"; c.stroke(); c.restore(); }
  },
  draw(c, r, s) {
    const h = auf(s), y = -HUB(h) * r, g = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r); g.addColorStop(0, "#ffcf4a"); g.addColorStop(1, "#c2451c"); c.fillStyle = g; c.fillRect(-r * 1.4, -r * 1.5, r * 2.8, r * 3);
    c.save(); c.translate(0, r * 0.0 + y * 0.25); baby(c, r * 0.76, s, "#57dc7e", "#fff0b8"); c.restore();
    const schale = (oy, pfad) => { c.save(); c.translate(0, oy); c.beginPath(); pfad(); c.closePath(); c.save(); c.clip(); c.rotate(s.a); reihen(c, r, 0.23, "#6fe3f0", ["#2cc0e0", "#1a9fd0"], "#0b4f86"); c.restore(); c.beginPath(); pfad(); c.closePath(); c.lineWidth = r * 0.15; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); c.lineWidth = r * 0.075; c.strokeStyle = "#e6fbff"; c.stroke(); c.restore(); };
    schale(0, () => { zack(c, r, 0.42, -0.12, 0); c.lineTo(r * 1.2, r * 1.3); c.lineTo(-r * 1.2, r * 1.3); });
    schale(y, () => { zack(c, r, -0.5, 0.1, 1); c.lineTo(r * 1.2, -r * 1.3); c.lineTo(-r * 1.2, -r * 1.3); }); c.save(); c.translate(0, y); glanz(c, r * 1.02); c.restore();
  },
  over(c, r, s) { splitter(c, r, s, 5, ["#25b8d8", "#e6fbff"]); },
  trail(c, pts, r, t) {
    const G = c.globalAlpha;
    jeder(pts, 3, (p, u) => { const i = pts.indexOf(p), q = pts[Math.min(pts.length - 1, i + 2)], w = Math.atan2(q.y - p.y - r * 0.12, q.x - p.x), o = (p.id % 2 ? 1 : -1) * r * 0.3 * (1 - u * 0.4); if (i < 2) return; c.globalAlpha = G * p.k * Math.min(1, (1 - u) * 2.2); flamme(c, p.x, p.y + o + Math.sin(t * 8 + p.id) * r * 0.06, r * (0.36 - 0.2 * u), w, FEUER); }); c.globalAlpha = G;
  },
};

// ---------- C: Ausreißer ----------
const glied = h => 1 + h * 0.1;
const KOPF = -0.6;
const cPfad = (c, r, s) => { const g = glied(auf(s)), k = (w, d, R) => { const x = Math.cos(w) * d * g * r, y = Math.sin(w) * d * g * r; c.moveTo(x + R * r, y); c.arc(x, y, R * r, 0, TAU); c.closePath(); }; c.moveTo(r, 0); c.arc(0, 0, r, 0, TAU); c.closePath(); k(KOPF, 0.84, 0.43); hoerner(c, r, g, s.a); schwanz(c, r, g); };
const schwanz = (c, r, g) => { c.save(); c.rotate(KOPF + Math.PI + 0.05); c.scale(g, g); [[0.75, -0.2], [1.02, -0.12], [1.02, -0.3], [1.34, 0.02], [1.02, 0.34], [1.02, 0.16], [0.75, 0.24]].forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.closePath(); c.restore(); };
// Hörnchen stehen wie das Gesicht aufrecht
const hoerner = (c, r, g, a, nur = 0) => { c.save(); c.translate(Math.cos(KOPF) * 0.84 * g * r, Math.sin(KOPF) * 0.84 * g * r); c.rotate(-a); for (const d of nur ? [nur] : [-1, 1]) { const p = [[0.13, -0.36], [0.31, -0.58], [0.31, -0.26]]; (d > 0 ? p : p.reverse()).forEach(([x, y], i) => (i ? c.lineTo(d * x * r, y * r) : c.moveTo(d * x * r, y * r))); c.closePath(); } if (!nur) { c.moveTo(-0.09 * r, -0.36 * r); c.lineTo(0, -0.55 * r); c.lineTo(0.09 * r, -0.36 * r); c.closePath(); } c.restore(); };
const C = {
  idee: "Ausreißer: Kopf und Schwanz schauen aus dem Ei", shade: 0.3,
  path(c, r, s) { c.rotate(s.a); cPfad(c, r, s); c.rotate(-s.a); },
  draw(c, r, s) {
    const h = auf(s), g = glied(h), col = "#3fe0c5"; c.save(); c.rotate(s.a);
    c.fillStyle = col; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3);
    c.beginPath(); schwanz(c, r, g); c.fillStyle = "#ff7f50"; c.fill(); rand(c, r, 0.05);
    circ(c, 0, 0, r * 0.99); c.save(); c.clip(); reihen(c, r, 0.24, "#ffd95a", ["#ffb52e", "#ff9d26"], "#b8481a"); c.restore(); circ(c, 0, 0, r * 0.97); c.lineWidth = r * 0.06; c.strokeStyle = "#c4551a"; c.stroke();
    // Bruchkante, aus der der Kopf kommt
    const kx = Math.cos(KOPF) * r, ky = Math.sin(KOPF) * r;
    const kante = () => { c.beginPath(); for (let i = 0; i < 14; i++) { const w = i / 14 * TAU, d = r * (i % 2 ? 0.45 : 0.6) * (1 + h * 0.08); c.lineTo(kx * 0.8 + Math.cos(w) * d, ky * 0.8 + Math.sin(w) * d); } c.closePath(); };
    c.save(); circ(c, 0, 0, r); c.clip(); kante(); c.lineWidth = r * 0.13; c.lineJoin = "round"; c.strokeStyle = "#fff6d0"; c.stroke(); c.fillStyle = "#8c3312"; c.fill();
    c.strokeStyle = "#8c3312"; c.lineWidth = r * 0.07; c.lineCap = "round"; for (const z of [[[-0.02, -0.42], [-0.2, -0.36], [-0.28, -0.52], [-0.48, -0.44]], [[0.42, 0.12], [0.32, 0.28], [0.46, 0.4], [0.36, 0.56]]]) { c.beginPath(); z.forEach(([x, y]) => c.lineTo(x * r, y * r)); c.stroke(); } c.restore();
    c.beginPath(); hoerner(c, r, g, s.a); c.fillStyle = "#ff7f50"; c.fill(); rand(c, r, 0.05); for (const d of [-1, 1]) { c.beginPath(); hoerner(c, r, g, s.a, d); c.fillStyle = "#fff0b8"; c.fill(); rand(c, r, 0.05); }
    c.save(); c.translate(kx * 0.84 * g, ky * 0.84 * g); circ(c, 0, 0, r * 0.41); c.fillStyle = col; c.fill(); rand(c, r, 0.05); c.rotate(-s.a); c.restore();
    c.save(); c.translate(kx * 0.86 * g, ky * 0.86 * g); c.rotate(-s.a); const L = blick(s), zu = blinzelt(s); c.beginPath(); c.ellipse(0, r * 0.17, r * 0.24, r * 0.12, 0, 0, TAU); c.fillStyle = "#b4f3e6"; c.fill(); for (const d of [-1, 1]) { auge(c, d * r * 0.165, -r * 0.08, r * 0.15, L, h, zu); circ(c, d * r * 0.06, r * 0.13, r * 0.025); c.fillStyle = "#12756f"; c.fill(); } c.beginPath(); c.arc(0, r * 0.15, r * 0.1, 0.4, Math.PI - 0.4); c.lineWidth = r * 0.04; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); c.restore();
    c.restore(); glanz(c, r);
  },
  over(c, r, s) { splitter(c, r, s, 6, ["#ffb52e", "#fff0a0"]); },
  trail(c, pts, r, t) {
    const G = c.globalAlpha;
    // zwei Funkenschnüre, die sich umeinander winden
    jeder(pts, 1, (p, u) => { for (const d of [-1, 1]) { const y = p.y + d * Math.sin(p.id * 0.42) * r * 0.55 * (0.5 + u * 0.5), q = r * (0.17 - 0.12 * u); c.globalAlpha = G * p.k * (1 - u); circ(c, p.x, y, q); c.fillStyle = d > 0 ? "#ff7a1f" : "#ffd24a"; c.fill(); } });
    jeder(pts, 5, (p, u) => { c.globalAlpha = G * p.k * Math.min(1, (1 - u) * 2); funke(c, p.x, p.y - u * r * 0.7 + Math.sin(p.id) * r * 0.4, r * 0.3 * (1 - u * 0.5) * (0.85 + 0.15 * Math.sin(t * 12 + p.id)), "#fff3a8"); }); c.globalAlpha = G;
  },
};
export const varianten = [A, B, C];
