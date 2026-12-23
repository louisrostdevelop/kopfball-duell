// Drachenei: Schuppenschale mit goldener Bruchkante, ein Drachenbaby trägt sie als Hut
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const T = 0.45, GRUEN = "#57dc7e", GOLD = "#ffd24a", SPALT = Array.from({ length: 9 }, (_, i) => i / 4 - 1);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const auf = s => (s.hit < 0.5 ? Math.sin((s.hit / 0.5) ** 0.55 * Math.PI) : 0);
/** Höhe, um die der Schalenhut angehoben ist (in r) */
const hub = s => 0.03 + auf(s) * 0.17 + 0.012 * Math.sin(s.t * 3);
const rand = (c, b, col = INK) => { c.lineWidth = b; c.strokeStyle = col; c.lineJoin = c.lineCap = "round"; c.stroke(); };
const oval = (c, x, y, a, b, col) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = col; c.fill(); };
/** Kurvenzug für die rechte Seite, für d = -1 gespiegelt; gleicher Umlaufsinn wie arc */
function zug(c, p, d, r) { const q = p.map(([x, y]) => [d * x * r, y * r]); if (d < 0) q.reverse(); c.moveTo(...q[0]); for (let i = 1; i < q.length; i += 2) c.quadraticCurveTo(...q[i], ...q[i + 1]); c.closePath(); }
const HORN = [[0.24, -0.84], [0.32, -1.12], [0.55, -1.2], [0.62, -1.22], [0.62, -1.14], [0.56, -0.96], [0.62, -0.68]];
const FLUEGEL = [[-0.2, -0.16], [0.05, -0.48], [0.36, -0.58], [0.29, -0.41], [0.41, -0.26], [0.3, -0.24], [0.31, -0.04], [0.2, -0.04], [0.14, 0.12], [0, 0.16], [-0.2, 0.2]];
const hoerner = (c, r, s, d) => { c.save(); c.translate(0, -hub(s) * r); zug(c, HORN, d, r); c.restore(); };
const fluegel = (c, r, s, d) => { c.save(); c.translate(d * r * 0.88, 0); c.rotate(-d * (Math.sin(s.t * 9) * 0.1 + auf(s) * 0.22 - 0.04)); zug(c, FLUEGEL, d, r); c.restore(); };

function auge(c, x, y, R, lx, ly, zu) {
  if (zu) { c.beginPath(); c.arc(x, y - R * 0.2, R * 0.8, 0.3, Math.PI - 0.3); rand(c, R * 0.32); return; }
  oval(c, x, y, R * 0.94, R * 1.08, "#fff"); rand(c, R * 0.22); const px = x + lx * R * 0.24, py = y + ly * R * 0.24 + R * 0.04;
  circ(c, px, py, R * 0.66); c.fillStyle = INK; c.fill(); circ(c, px - R * 0.22, py - R * 0.26, R * 0.25); c.fillStyle = "#fff"; c.fill();
}
/** Babykopf im Spalt, Einheit r */
function baby(c, r, s) {
  const h = auf(s), v = Math.hypot(s.vx, s.vy), k = Math.min(1, v / 350), [lx, ly] = v > 80 ? [s.vx / v * k, s.vy / v * k] : [Math.sin(s.t * 1.4), Math.sin(s.t * 0.9 + 1) * 0.4], zu = s.hit > 0.6 && s.t % 2.9 > 2.76;
  c.beginPath(); c.ellipse(0, r * 0.02, r * 0.74, r * 0.72, 0, 0, TAU); c.fillStyle = GRUEN; c.fill(); rand(c, r * 0.08);
  oval(c, 0, r * 0.31, r * 0.4, r * 0.22, "#b9f5bd");
  for (const d of [-1, 1]) { oval(c, d * r * 0.57, r * 0.17, r * 0.1, r * 0.075, "#ff8f9f"); oval(c, d * r * 0.1, r * 0.2, r * 0.035, r * 0.045, "#1c8a52"); auge(c, d * r * 0.31, -r * 0.1, r * 0.235 * (1 + h * 0.15), lx, ly, zu); }
  if (h > 0.25) { oval(c, 0, r * 0.38, r * 0.1, r * 0.11 * h, "#a3264a"); rand(c, r * 0.05); }
  else { c.beginPath(); c.arc(0, r * 0.24, r * 0.16, 0.35, Math.PI - 0.35); rand(c, r * 0.06); c.beginPath(); c.moveTo(r * 0.05, r * 0.4); c.lineTo(r * 0.09, r * 0.48); c.lineTo(r * 0.13, r * 0.37); c.closePath(); c.fillStyle = "#fff"; c.fill(); }
}
/** Schuppen in drei Ringen, innen über außen, Spitzen nach außen; ein Leuchten wandert durch die Ringe */
function schuppen(c, r, s, seite) {
  const h = TAU / 28, sicht = [0, 1].map(k => Array.from({ length: 14 }, (_, i) => (2 * i + k) * h).filter(w => Math.sin(w + s.a) * seite > 0.1)), P = (d, w) => [Math.cos(w) * d * r, Math.sin(w) * d * r];
  [[0.86, "#7a39e6"], [0.64, "#8f50f5"], [0.42, "#a56bff"]].slice(0, seite < 0 ? 3 : 2).forEach(([d, col], k) => {
    c.beginPath(); for (const w of sicht[k % 2]) { c.moveTo(...P(d - 0.24, w - h)); c.lineTo(...P(d, w - h)); c.quadraticCurveTo(...P(d + 0.15, w - h * 0.8), ...P(d + 0.18, w)); c.quadraticCurveTo(...P(d + 0.15, w + h * 0.8), ...P(d, w + h)); c.lineTo(...P(d - 0.24, w + h)); }
    c.fillStyle = col; c.fill(); c.fillStyle = `rgba(255,190,255,${0.45 * Math.max(0, Math.sin(s.t * 2.6 + k * 1.1)) ** 3})`; c.fill(); rand(c, r * 0.05, "#43189c");
    c.beginPath(); for (const w of sicht[k % 2]) { c.moveTo(...P(d + 0.02, w - h * 0.6)); c.quadraticCurveTo(...P(d + 0.1, w - h * 0.55), ...P(d + 0.115, w - h * 0.1)); } rand(c, r * 0.045, "#cfa2ff");
  });
}
/** Schalenteil: seite -1 = Hut, 1 = Unterteil; die Schuppen drehen mit dem Ball, die Kante bleibt */
function schale(c, r, s, seite) {
  const y = i => (seite < 0 ? -0.47 + 0.13 * SPALT[i] ** 2 + (i % 2 ? -0.08 : 0.06) : 0.62 - 0.24 * SPALT[i] ** 2 + (i % 2 ? 0.07 : -0.08)) * r, kante = () => { c.beginPath(); SPALT.forEach((x, i) => c.lineTo(x * r * 0.93, y(i))); };
  kante(); c.arc(0, 0, r, seite * 0.35, seite * (Math.PI - 0.35), seite < 0); c.closePath();
  c.save(); c.clip(); c.rotate(s.a); schuppen(c, r, s, seite); c.rotate(-s.a); if (seite > 0) { c.beginPath(); c.arc(-r * 0.05, -r * 0.05, r * 0.95, 0, Math.PI); rand(c, r * 0.18, "rgba(20,0,70,.3)"); } c.restore(); kante(); rand(c, r * 0.19); rand(c, r * 0.09, GOLD);
}
/** kleine Flamme, Spitze zeigt in Richtung w */
function flamme(c, x, y, q, w) {
  c.save(); c.translate(x, y); c.rotate(w);
  for (const [k, col] of [[1, "#ff5a1f"], [0.68, "#ffb01f"], [0.36, "#fff3a8"]]) { c.beginPath(); c.moveTo(q * 1.9 * k, 0); c.quadraticCurveTo(q * 0.7 * k, -q * 0.95 * k, -q * 0.3 * k, -q * 0.8 * k); c.arc(-q * 0.2 * k, 0, q * 0.8 * k, -Math.PI / 2, Math.PI / 2, true); c.quadraticCurveTo(q * 0.7 * k, q * 0.95 * k, q * 1.9 * k, 0); c.fillStyle = col; c.fill(); }
  c.restore();
}

const drachenei = {
  idee: "Schalenhut: Drachenbaby mit Hörnchen und Flügeln im Ei", shade: false,
  path(c, r, s) { const y = -hub(s) * r; c.arc(0, 0, r, 0, TAU); c.closePath(); c.moveTo(r, y); c.arc(0, y, r, 0, TAU); c.closePath(); for (const d of [-1, 1]) { hoerner(c, r, s, d); fluegel(c, r, s, d); } },
  draw(c, r, s) {
    const y = -hub(s) * r;
    for (const d of [-1, 1]) { c.beginPath(); fluegel(c, r, s, d); c.fillStyle = "#ff8a4c"; c.fill(); rand(c, r * 0.1); }
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.arc(0, y, r, Math.PI, TAU); c.closePath(); c.fillStyle = "#33104f"; c.fill();
    c.save(); c.translate(0, y * 0.45); baby(c, r, s); c.restore();
    schale(c, r, s, 1); c.save(); c.translate(0, y); schale(c, r, s, -1); c.beginPath(); c.ellipse(-r * 0.56, -r * 0.63, r * 0.15, r * 0.075, -0.8, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.restore();
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.arc(0, y, r, Math.PI, TAU); c.closePath(); rand(c, r * 0.09);
    for (const d of [-1, 1]) { c.beginPath(); hoerner(c, r, s, d); c.fillStyle = "#fff0b8"; c.fill(); rand(c, r * 0.09); }
  },
  over(c, r, s) { // Schalensplitter fliegen aus dem Spalt
    if (!(s.hit < 0.5)) return; const u = s.hit / 0.5;
    for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, w = (i >> 1) * 0.5 - 0.75, l = r * (0.85 + 0.75 * (1 - (1 - u) ** 2.5)), q = r * 0.13 * Math.min(1, u * 8, (1 - u) * 2.5); c.save(); c.translate(d * Math.cos(w) * l, Math.sin(w) * l + r * 0.5 * u * u); c.rotate(i + d * u * 6); c.beginPath(); c.moveTo(-q, q * 0.6); c.lineTo(-q * 0.3, -q); c.lineTo(q, -q * 0.1); c.lineTo(q * 0.4, q * 0.8); c.closePath(); c.fillStyle = i % 3 ? "#9a5cf7" : GOLD; c.fill(); rand(c, q * 0.36); c.restore(); }
  },
  trail(c, pts, r, t) {
    pts.forEach((p, i) => {
      const u = p.age / T; if (u >= 1 || p.k <= 0.01 || i < 2) return; const o = p.id % 2 ? 1 : -1;
      if (p.id % 3 === 0) { const q = pts[Math.min(pts.length - 1, i + 2)], v = pts[i - 1]; flamme(c, p.x, p.y + (o * 0.3 * (1 - u * 0.4) + Math.sin(t * 8 + p.id) * 0.06) * r, r * 0.38 * p.k * (1 - u) ** 0.6, Math.atan2(q.y - v.y - r * 0.1, q.x - v.x)); }
      else if (p.id % 3 === 1) { circ(c, p.x, p.y - (o * 0.45 + u * 0.7) * r + (hash(p.id) - 0.5) * r * 0.4, r * 0.09 * p.k * (1 - u)); c.fillStyle = "#ffc93d"; c.fill(); }
    });
  },
};
export const varianten = [drachenei];
