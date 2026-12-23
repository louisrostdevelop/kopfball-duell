// Drachenei: das Ei bricht auf, ein Drachenbaby mit Hörnchen schaut heraus; beim Treffer hüpft der Schalenhut hoch und zeigt den Kamm
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const T = 0.45, GRUEN = "#57dc7e", LILA = "#8d4bf2", INNEN = "#ffeec2";
/** 0..1: Hut springt hoch, klappt zu und federt einmal nach */
const auf = s => (s.hit < 0.42 ? Math.sin((s.hit / 0.42) ** 0.6 * Math.PI) : s.hit < 0.56 ? 0.16 * Math.sin((s.hit - 0.42) / 0.14 * Math.PI) : 0);
const rand = (c, b, col = INK) => { c.lineWidth = b; c.strokeStyle = col; c.lineJoin = c.lineCap = "round"; c.stroke(); };
const oval = (c, x, y, a, b, col) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = col; c.fill(); };
const linie = (c, r, p) => p.forEach(([x, y]) => c.lineTo(x * r, y * r));
/** Kurvenzug für die rechte Seite, für d = -1 gespiegelt; gleicher Umlaufsinn wie arc */
function zug(c, p, d, r) { const q = p.map(([x, y]) => [d * x * r, y * r]); if (d < 0) q.reverse(); c.moveTo(...q[0]); for (let i = 1; i < q.length; i += 2) c.quadraticCurveTo(...q[i], ...q[i + 1]); c.closePath(); }
const HORN = [[0.5, -0.5], [0.8, -0.66], [0.84, -0.98], [0.86, -1.06], [0.93, -1], [1.2, -0.66], [0.9, -0.18]], KAMM = [[-0.36, -0.66], [-0.3, -0.98], [-0.13, -0.84], [0, -1.16], [0.13, -0.84], [0.3, -0.98], [0.36, -0.66]];
// Bruchkanten, links nach rechts; Risse laufen aus den Kerben in die Schale
const HUT = [[-0.99, -0.2], [-0.8, -0.5], [-0.63, -0.42], [-0.36, -0.72], [0, -0.5], [0.36, -0.72], [0.63, -0.42], [0.8, -0.5], [0.99, -0.2]];
const NAPF = [[-0.97, 0.25], [-0.76, 0.52], [-0.54, 0.44], [-0.27, 0.76], [0, 0.66], [0.27, 0.76], [0.54, 0.44], [0.76, 0.52], [0.97, 0.25]];
const RISS = [[0.36, -0.72], [0.27, -0.84], [0.42, -0.9], [0.35, -1.01]];

const hoerner = (c, r, s) => { for (const d of [-1, 1]) zug(c, HORN, d, r * (1 + auf(s) * 0.05)); };
const kamm = (c, r) => { linie(c, r, KAMM); c.closePath(); };
const kopf = (c, r) => { c.moveTo(r * 0.94, 0); c.ellipse(0, 0, r * 0.94, r * 0.8, 0, 0, TAU); };
const amHut = (c, r, s, f) => { const h = auf(s); c.save(); c.translate(0, -r * (h * 0.45 + 0.01 * Math.sin(s.t * 3))); c.rotate(h * 0.12); f(); c.restore(); };
/** Eispitze oben, unten rund */
const hut = (c, r) => { c.moveTo(-r * 0.99, -r * 0.2); c.bezierCurveTo(-r, -r * 0.8, -r * 0.5, -r * 1.24, 0, -r * 1.24); c.bezierCurveTo(r * 0.5, -r * 1.24, r, -r * 0.8, r * 0.99, -r * 0.2); linie(c, r, HUT.slice(0, -1).reverse()); c.closePath(); };
/** dunkles Eiinnere zwischen Hut und Kopf, sichtbar solange der Hut in der Luft ist */
const innen = (c, r, s) => { const y = auf(s) * 0.44; c.moveTo(-r * 0.92, 0); c.lineTo(-r * 0.92, -r * (0.26 + y)); c.lineTo(-r * 0.6, -r * (0.66 + y)); c.lineTo(r * 0.6, -r * (0.66 + y)); c.lineTo(r * 0.92, -r * (0.26 + y)); c.lineTo(r * 0.92, 0); c.closePath(); };
const napf = (c, r) => { c.moveTo(r * 0.97, r * 0.25); c.arc(0, 0, r, 0.253, Math.PI - 0.253); linie(c, r, NAPF.slice(1)); c.closePath(); };

function auge(c, x, y, R, lx, ly, zu) {
  if (zu) { c.beginPath(); c.arc(x, y - R * 0.2, R * 0.8, 0.3, Math.PI - 0.3); rand(c, R * 0.32); return; }
  oval(c, x, y, R * 0.94, R * 1.08, "#fff"); rand(c, R * 0.22); const px = x + lx * R * 0.24, py = y + ly * R * 0.24 + R * 0.04;
  circ(c, px, py, R * 0.66); c.fillStyle = INK; c.fill(); circ(c, px - R * 0.22, py - R * 0.26, R * 0.25); c.fillStyle = "#fff"; c.fill();
}
/** Babykopf im Spalt */
function baby(c, r, s) {
  const h = auf(s), v = Math.hypot(s.vx, s.vy), k = Math.min(1, v / 350), [lx, ly] = v > 80 ? [s.vx / v * k, s.vy / v * k] : [Math.sin(s.t * 1.4), Math.sin(s.t * 0.9 + 1) * 0.4], zu = s.hit > 0.6 && s.t % 2.9 > 2.76;
  c.beginPath(); kopf(c, r); c.fillStyle = GRUEN; c.fill(); rand(c, r * 0.09);
  oval(c, 0, r * 0.36, r * 0.48, r * 0.27, "#b9f5bd");
  for (const d of [-1, 1]) { oval(c, d * r * 0.68, r * 0.24, r * 0.13, r * 0.09, "#ff8f9f"); auge(c, d * r * 0.34, -r * 0.1, r * 0.27 * (1 + h * 0.12), lx, ly, zu); }
  if (h > 0.2) { oval(c, 0, r * 0.36, r * 0.15, r * 0.16 * h, "#a3264a"); rand(c, r * 0.06); return; }
  c.beginPath(); c.arc(0, r * 0.22, r * 0.24, 0.12, Math.PI - 0.12); c.closePath(); c.fillStyle = "#a3264a"; c.fill();
  for (const d of [-1, 1]) { c.beginPath(); linie(c, r, [[d * 0.19, 0.25], [d * 0.12, 0.37], [d * 0.05, 0.25]]); c.fillStyle = "#fff"; c.fill(); }
  c.beginPath(); c.arc(0, r * 0.22, r * 0.24, 0.12, Math.PI - 0.12); c.closePath(); rand(c, r * 0.06);
}
/** Schalenteil: breite helle Bruchkante (zur Öffnung versetzt), davor die Schale; Schuppen drehen mit dem Ball und wachsen erst dort, wo Schale ist */
function schale(c, r, s, form, dicke, a) {
  c.save(); c.translate(0, dicke * r); c.beginPath(); form(c, r); c.restore(); c.fillStyle = INNEN; c.fill(); rand(c, r * 0.09); c.fill();
  c.beginPath(); form(c, r); c.fillStyle = LILA; c.fill(); c.save(); c.clip();
  for (let i = 0; i < 7; i++) {
    const w = i / 7 * TAU + a, y = Math.sin(w), g = Math.min(1, Math.max(0, (Math.abs(y) - 0.45) * 4)), d = y < 0 ? 0.96 : 0.86; if (g <= 0) continue;
    c.save(); c.translate(Math.cos(w) * d * r * 0.92, y * d * r); c.rotate(w); c.scale(g, g); c.beginPath(); c.ellipse(0, 0, r * 0.12, r * 0.15, 0, 0, TAU); c.fillStyle = i % 2 ? "#c79bff" : "#ff8ad8"; c.fill(); c.restore();
  }
  c.beginPath(); c.arc(-r * 0.08, -r * 0.1, r * 1.02, 0.1, Math.PI * 0.8); rand(c, r * 0.16, "rgba(40,0,110,.3)"); c.restore();
}
/** Pfad einer Flamme, Spitze zeigt in Richtung w */
function flamme(c, x, y, q, w) {
  c.save(); c.translate(x, y); c.rotate(w); c.moveTo(q * 2, 0); c.quadraticCurveTo(q * 0.7, -q * 0.95, -q * 0.3, -q * 0.8); c.arc(-q * 0.2, 0, q * 0.8, -Math.PI / 2, Math.PI / 2, true); c.quadraticCurveTo(q * 0.7, q * 0.95, q * 2, 0); c.closePath(); c.restore();
}

const drachenei = {
  idee: "Schlüpfer: Drachenbaby schaut aus dem aufgebrochenen Ei", shade: false, wobble: true,
  path(c, r, s) { kopf(c, r); c.closePath(); napf(c, r); innen(c, r, s); amHut(c, r, s, () => hut(c, r)); hoerner(c, r, s); kamm(c, r); },
  draw(c, r, s) {
    c.beginPath(); innen(c, r, s); c.fillStyle = "#4a1f8f"; c.fill(); rand(c, r * 0.12);
    c.beginPath(); kamm(c, r); c.fillStyle = "#ff8a3c"; c.fill(); rand(c, r * 0.09);
    baby(c, r, s); c.beginPath(); hoerner(c, r, s); c.fillStyle = "#ffd76a"; c.fill(); rand(c, r * 0.09); schale(c, r, s, napf, -0.13, s.a);
    amHut(c, r, s, () => { schale(c, r, s, hut, 0.13, s.a); c.beginPath(); linie(c, r, RISS); rand(c, r * 0.06); c.beginPath(); c.ellipse(-r * 0.5, -r * 0.83, r * 0.17, r * 0.08, -0.75, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.beginPath(); hut(c, r); rand(c, r * 0.09); });
    c.beginPath(); c.arc(0, 0, r, 0.253, Math.PI - 0.253); rand(c, r * 0.09);
  },
  over(c, r, s) { // Schalensplitter mit weißem Rand
    if (!(s.hit < 0.5)) return; const u = s.hit / 0.5;
    for (let i = 0; i < 4; i++) { const d = i % 2 ? 1 : -1, w = 0.42 + (i >> 1) * 0.42, l = r * (0.95 + 0.6 * (1 - (1 - u) ** 2.5)), q = r * 0.18 * Math.min(1, u * 8, (1 - u) * 2.5); c.save(); c.translate(d * Math.cos(w) * l, Math.sin(w) * l + r * 0.4 * u * u); c.rotate(i + d * u * 6); c.beginPath(); c.moveTo(-q, q * 0.6); c.lineTo(-q * 0.3, -q); c.lineTo(q, -q * 0.1); c.lineTo(q * 0.4, q * 0.8); c.closePath(); rand(c, q * 0.95, "#fff"); rand(c, q * 0.4); c.fillStyle = i > 1 ? "#b98aff" : INNEN; c.fill(); c.restore(); }
  },
  trail(c, pts, r, t) { // dichte Feuerspur: je Farbe eine Form aus vielen Flammen, hinten lösen sich Funken
    const q = pts.filter((p, i) => i > 0 && p.age < T && p.k > 0.01), n = q.length;
    for (const [k, col, weg] of [[1, "#ff4a1f", 1], [0.7, "#ff9a1f", 0.8], [0.42, "#ffe26a", 0.55]]) {
      c.beginPath();
      q.forEach((p, i) => { const u = p.age / T / weg, a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)]; if (u < 1 && p.id % 2) flamme(c, p.x, p.y + Math.sin(p.id * 1.9 + t * 9) * 0.32 * r * k * (0.3 + u * 0.7), r * 0.72 * k * p.k * (1 - u) ** 0.8, Math.atan2(b.y - a.y, b.x - a.x) + Math.sin(p.id * 2.3) * 0.35); });
      c.fillStyle = col; c.fill();
    }
    c.fillStyle = "#ffc93d"; c.beginPath();
    for (const p of q) if (p.id % 4 === 0) { const u = p.age / T, x = p.x, y = p.y + (p.id % 8 ? 1 : -1) * (0.45 + u * 0.45) * r, l = r * 0.13 * p.k * Math.min(1, u * 5, (1 - u) * 2); c.moveTo(x + l, y); c.arc(x, y, l, 0, TAU); }
    c.fill();
  },
};
export const varianten = [drachenei];
