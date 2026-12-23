// Ball "Hamsterkugel": durchsichtige zweifarbige Laufkugel, darin rennt ein Hamster immer aufrecht; Treffer: er purzelt
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, PI = Math.PI, PINK = "#ff4595", TUERKIS = "#14c4d8", GELB = "#ffd22e";
const FELL = "#ff9a2b", TIEF = "#d96a16", CREME = "#fff3d9", ROSA = "#ffb0a0";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const klemm = x => Math.max(0, Math.min(1, x));
const form = (c, fn, col, lw = 0.055) => { c.beginPath(); fn(); if (lw) stroke(c, lw * 2); c.fillStyle = col; c.fill(); };
const ell = (c, x, y, a, b, w = 0) => { c.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); c.ellipse(x, y, a, b, w, 0, TAU); };
/** Purzeln: eine ganze Rolle in 0.5 s, danach wieder aufrecht */
const purzelt = s => s.hit >= 0 && s.hit < 0.46;
const rolle = s => (s.hit >= 0 && s.hit < 0.5 ? TAU * (1 - (1 - s.hit / 0.5) ** 2) * (s.vx < -20 ? -1 : 1) : 0);
const blinzel = t => { const u = t % 2.9; return u > 2.72 ? Math.max(0.12, Math.abs(u - 2.81) / 0.09) : 1; };

/** Sonnenblumenkern, Spitze nach oben */
function kern(c, x, y, z, rot, rand = true) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z); c.lineJoin = "round";
  c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(0.42, -0.45, 0.66, 0.05, 0.5, 0.5); c.bezierCurveTo(0.36, 0.92, -0.36, 0.92, -0.5, 0.5); c.bezierCurveTo(-0.66, 0.05, -0.42, -0.45, 0, -1); c.closePath();
  if (rand) { c.lineWidth = 0.62; c.strokeStyle = "#fff"; c.stroke(); } stroke(c, 0.3); c.fillStyle = "#3a3550"; c.fill();
  c.beginPath(); for (const q of [-0.26, 0.26]) { c.moveTo(q * 0.3, -0.75); c.quadraticCurveTo(q * 1.6, 0, q * 0.9, 0.62); } c.lineWidth = 0.17; c.lineCap = "round"; c.strokeStyle = "#fff3d6"; c.stroke(); c.restore();
}
function auge(c, d, s) {
  const x = d * 0.27, y = -0.12, z = 0.18;
  if (purzelt(s)) { c.beginPath(); c.moveTo(x + d * z * 0.8, y - z * 0.75); c.lineTo(x - d * z * 0.6, y); c.lineTo(x + d * z * 0.8, y + z * 0.75); c.lineCap = "round"; stroke(c, 0.095); return; }
  const px = x - d * 0.02 + 0.025 * Math.sin(s.t * 1.4); c.save(); form(c, () => ell(c, x, y, z, z * 1.14 * blinzel(s.t)), "#fff"); c.clip();
  circ(c, px, y + 0.01, z * 0.78); c.fillStyle = INK; c.fill(); circ(c, px - 0.05, y - 0.055, z * 0.32); c.fillStyle = "#fff"; c.fill(); c.restore();
}
/** Hamster von vorn: großer Kopf mit Backen, trippelnde Füße, Kern in den Pfoten */
function hamster(c, s) {
  const st = Math.sin(s.a * 2.2 + s.t * 9), wild = purzelt(s), kaut = wild ? 0 : 0.012 * Math.sin(s.t * 16);
  c.rotate(0.04 * st); if (wild) c.scale(1.05, 0.95);
  for (const d of [-1, 1]) { form(c, () => ell(c, d * 0.45, -0.53, 0.2, 0.21, d * 0.5), TIEF); form(c, () => ell(c, d * 0.45, -0.51, 0.105, 0.12, d * 0.5), ROSA, 0); }
  for (const d of [-1, 1]) { // Füße mit zwei Zehenstrichen
    const x = d * 0.29, y = 0.76 - 0.11 * Math.max(0, d * st); form(c, () => ell(c, x, y, 0.21, 0.13), ROSA);
    c.beginPath(); for (const q of [-0.07, 0.07]) { c.moveTo(x + q, y + 0.02); c.lineTo(x + q, y + 0.1); } c.lineCap = "round"; stroke(c, 0.045);
  }
  const leib = () => { c.moveTo(0, -0.66); c.bezierCurveTo(0.42, -0.66, 0.58, -0.36, 0.6, -0.1); c.bezierCurveTo(0.84, 0.12, 0.76, 0.5, 0.48, 0.58); c.quadraticCurveTo(0, 0.78, -0.48, 0.58); c.bezierCurveTo(-0.76, 0.5, -0.84, 0.12, -0.6, -0.1); c.bezierCurveTo(-0.58, -0.36, -0.42, -0.66, 0, -0.66); c.closePath(); };
  form(c, leib, FELL, 0.06); c.save(); c.clip();
  c.beginPath(); for (const d of [-1, 1]) ell(c, d * 0.36, 0.3, 0.33, 0.27); ell(c, 0, 0.4, 0.34, 0.4); ell(c, 0, -0.5, 0.09, 0.4); c.fillStyle = CREME; c.fill(); c.restore();
  c.beginPath(); for (const d of [-1, 1]) ell(c, d * 0.53, 0.17, 0.12, 0.085); c.fillStyle = "#ff8f86"; c.fill();
  for (const d of [-1, 1]) auge(c, d, s);
  if (wild) form(c, () => ell(c, 0, 0.29, 0.12, 0.1), "#c8354a", 0.045);
  else { form(c, () => c.roundRect(-0.085, 0.2, 0.17, 0.15 + kaut, 0.04), "#fff", 0.035); c.beginPath(); c.moveTo(0, 0.22); c.lineTo(0, 0.33); stroke(c, 0.035); }
  c.beginPath(); c.arc(-0.1, 0.13 + kaut, 0.11, 0.1, PI - 0.4); c.moveTo(0.2, 0.17); c.arc(0.1, 0.13 + kaut, 0.11, 0.4, PI - 0.1); c.lineCap = "round"; stroke(c, 0.055);
  form(c, () => ell(c, 0, 0.08, 0.095, 0.07), "#ff5f86", 0.04);
  if (!wild) kern(c, 0, 0.51 + kaut, 0.23, 0, false);
  for (const d of [-1, 1]) form(c, () => (wild ? ell(c, d * 0.62, 0.02, 0.13, 0.12) : ell(c, d * 0.2, 0.55, 0.11, 0.095, d * 0.4)), ROSA, 0.045);
}
/** gelbe Verschlusskappen, brechen den Kreis auf und zeigen die Drehung */
const kappen = (c, r, s, fn) => { c.save(); c.scale(r, r); c.lineJoin = "round"; for (const q of [0, PI]) { c.save(); c.rotate(s.a + q); fn(); c.restore(); } c.restore(); };
/** zwei Farbhälften als Bogenband */
const band = (c, d, b, a) => { c.save(); c.globalAlpha *= a; c.lineCap = "butt"; c.lineWidth = b; [PINK, TUERKIS].forEach((f, i) => { c.beginPath(); c.arc(0, 0, d, i * PI, (i + 1) * PI); c.strokeStyle = f; c.stroke(); }); c.restore(); };

const HAMSTER = {
  idee: "Laufkugel, Hamster trippelt mit Kern in den Pfoten", glass: true, shade: false,
  under(c, r, s) { kappen(c, r, s, () => { c.beginPath(); c.roundRect(0.8, -0.24, 0.44, 0.48, 0.12); c.lineWidth = 0.26; c.strokeStyle = "#fff"; c.stroke(); stroke(c, 0.1); }); },
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = "round";
    c.save(); c.rotate(s.a); band(c, 0.5, 1.02, 0.9); c.restore();
    const g = c.createRadialGradient(0, -0.05, 0.3, 0, 0, 0.95); g.addColorStop(0, "rgba(244,253,255,.96)"); g.addColorStop(0.6, "rgba(240,252,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    c.save(); c.translate(0, 0.02); c.rotate(rolle(s)); c.scale(0.89, 0.89); hamster(c, s); c.restore();
    // vordere Schale: farbiger Rand mit Luftschlitzen, Randschatten, Glanzbogen
    c.save(); c.rotate(s.a); band(c, 0.9, 0.2, 0.85); c.lineCap = "round"; c.beginPath();
    for (let i = 0; i < 8; i++) { const w = (i + 0.5) * TAU / 8; c.moveTo(Math.cos(w - 0.1) * 0.89, Math.sin(w - 0.1) * 0.89); c.arc(0, 0, 0.89, w - 0.1, w + 0.1); } stroke(c, 0.085); c.restore();
    circ(c, 0, 0, 0.8); c.lineWidth = 0.04; c.strokeStyle = "rgba(255,255,255,.75)"; c.stroke();
    c.beginPath(); c.arc(0, 0, 0.92, 0.1, 2.2); c.lineWidth = 0.16; c.strokeStyle = "rgba(10,10,70,.28)"; c.stroke(); circ(c, 0, 0, 1); stroke(c, 0.1);
    c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 0.8, PI * 1.07, PI * 1.34); c.lineWidth = 0.13; c.strokeStyle = "rgba(255,255,255,.95)"; c.stroke(); circ(c, 0.8 * Math.cos(PI * 1.44), 0.8 * Math.sin(PI * 1.44), 0.065); c.fillStyle = "#fff"; c.fill(); c.restore();
  },
  over(c, r, s) {
    kappen(c, r, s, () => { form(c, () => c.roundRect(0.8, -0.24, 0.44, 0.48, 0.12), GELB, 0.05); c.beginPath(); c.moveTo(0.93, -0.12); c.lineTo(0.93, 0.12); c.moveTo(1.08, -0.12); c.lineTo(1.08, 0.12); c.lineWidth = 0.055; c.lineCap = "round"; c.strokeStyle = "#c98a00"; c.stroke(); });
    // Kerne fliegen verschieden groß und verschieden weit weg
    const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return; const e = 1 - (1 - u) ** 2;
    for (let i = 0; i < 5; i++) { const w = i * 1.31 - 2.6 + 0.5 * hash(i), d = r * (0.85 + (0.4 + 0.3 * hash(i + 7)) * e); kern(c, Math.cos(w) * d, Math.sin(w) * d + r * 0.2 * u * u, r * (0.13 + 0.1 * hash(i + 3)) * Math.min(1, u * 7, (1 - u) * 3), w + u * 9 + i); }
  },
  trail(c, pts, r) {
    for (const p of pts) {
      const u = p.age / DAUER; if (p.id % 3 || u >= 1 || p.k < 0.02) continue;
      const n = p.id / 3, h = hash(n * 3.3); c.save(); c.globalAlpha *= klemm(p.k * (1 - u) * 2.6); kern(c, p.x, p.y + (h - 0.5) * r * 1.4 + u * u * r * 0.7, r * (0.3 + 0.14 * h) * (1 - 0.35 * u), n * 2.3 + u * 7); c.restore();
    }
  },
};

export const varianten = [HAMSTER];
