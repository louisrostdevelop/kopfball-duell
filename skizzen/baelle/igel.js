// Ball "Igel": rollt als Stachelkugel, in Ruhe (oder erschrocken beim Treffer) schaut das Gesicht mit spitzer Schnauze heraus
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, PI = Math.PI;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const klemm = x => Math.max(0, Math.min(1, x)), weich = x => { x = klemm(x); return x * x * (3 - 2 * x); };
const form = (c, fn, col, lw = 0.055) => { c.beginPath(); fn(); if (lw) stroke(c, lw * 2); c.fillStyle = col; c.fill(); };
const ell = (c, x, y, a, b, w = 0) => { c.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); c.ellipse(x, y, a, b, w, 0, TAU); };

/** Schreck: schnell da, nach 0.5 s vorbei; offen: 0 = Stachelkugel, 1 = Gesicht ganz draußen */
const schreck = s => (s.hit >= 0 && s.hit < 0.5 ? weich(s.hit / 0.04 + 0.25) * (1 - weich((s.hit - 0.28) / 0.22)) : 0);
const offen = s => Math.max(1 - weich((Math.hypot(s.vx || 0, s.vy || 0) - 60) / 220), schreck(s));
const zitter = (s, i) => (s.hit < 0.5 ? Math.sin(s.hit * 62 + i * 2.3) * (1 - s.hit / 0.5) : 0);
const seite = s => (s.vx < -20 ? -1 : 1);
const blinzel = t => { const u = t % 3.1; return u > 2.9 ? Math.abs(u - 3) / 0.1 : 1; };

// ---------- Stacheln: zwei Reihen und eine Rosette in der Mitte ----------
const AUSSEN = { n: 11, a: 0.62, b: 1.29, br: 0.27, col: "#a3562a", hell: "#cf7a35", spitze: "#ffd590" };
const REIHEN = [AUSSEN, { n: 9, a: 0.3, b: 0.96, br: 0.25, col: "#6b3520", hell: "#7d4125", spitze: "#ffbd6b" }, { n: 5, a: 0, b: 0.56, br: 0.23, col: "#54281b", hell: "#63301f", spitze: "#f5a452" }];
/** wo das Gesicht herausschaut (vorn unten), legen sich Stacheln und Blätter an: 0 = frei, 1 = angelegt */
const kahl = (s, w) => offen(s) * weich((Math.cos(w + s.a - (seite(s) > 0 ? 0.95 : PI - 0.95)) + 0.05) / 0.5);
const winkel = (s, q, i, k) => (i + k / 2) * TAU / q.n + 0.05 * zitter(s, i + k * 4);
const laenge = (s, q, i, k) => q.b + 0.05 * zitter(s, i + k) - (q === AUSSEN ? 0.36 * kahl(s, winkel(s, q, i, k)) : 0);
/** Stachel entlang +x mit leichtem Schwung */
const stachelPfad = (c, a, b, br) => { c.moveTo(a, -br); c.quadraticCurveTo((a + b) / 2, -br * 0.7, b, br * 0.45); c.quadraticCurveTo((a + b) / 2, br * 1.1, a, br); c.closePath(); };
function stachel(c, q, w, b) {
  c.save(); c.rotate(w); form(c, () => stachelPfad(c, q.a, b, q.br), q.col, 0.05); c.clip();
  c.beginPath(); c.moveTo(q.a, -q.br); c.lineTo(b, -q.br); c.lineTo(b, q.br * 0.4); c.lineTo(q.a, -q.br * 0.1); c.fillStyle = q.hell; c.fill();
  c.fillStyle = q.spitze; c.fillRect(b - (q.b - q.a) * (q === AUSSEN ? 0.27 : 0.36), -1, 1, 2); c.restore();
}

// ---------- Herbstblätter ----------
const LAUB = [["#f0333f", "#9c1430"], ["#ff8a1f", "#c04a08"], ["#b5d334", "#6a8a18"]];
const AHORN = [[0, -1], [0.17, -0.56], [0.48, -0.74], [0.44, -0.36], [0.97, -0.3], [0.68, 0.04], [0.8, 0.34], [0.32, 0.3], [0.1, 0.52]];
function blattPfad(c, f) {
  if (f % 3 === 0) { AHORN.forEach(([x, y]) => c.lineTo(x, y)); for (let i = AHORN.length - 1; i > 0; i--) c.lineTo(-AHORN[i][0], AHORN[i][1]); }
  else { c.moveTo(0, -1.05); c.bezierCurveTo(0.85, -0.5, 0.75, 0.35, 0, 0.62); c.bezierCurveTo(-0.75, 0.35, -0.85, -0.5, 0, -1.05); }
  c.closePath();
}
function blatt(c, x, y, z, rot, f, sx = 1) {
  if (z <= 0) return;
  const [col, tief] = LAUB[f % 3]; c.save(); c.translate(x, y); c.rotate(rot); c.scale(z * sx, z); c.lineJoin = c.lineCap = "round";
  c.beginPath(); c.moveTo(0, 0.4); c.quadraticCurveTo(0.04, 0.7, 0.16, 0.95); stroke(c, 0.26); form(c, () => blattPfad(c, f), col, 0.13);
  c.beginPath(); c.moveTo(0, -0.62); c.lineTo(0, 0.5); c.moveTo(0.38, -0.26); c.lineTo(0, 0.04); c.lineTo(-0.38, -0.26); c.lineWidth = 0.13; c.strokeStyle = tief; c.stroke(); c.restore();
}
/** drei Blätter stecken auf den Stacheln 1, 5 und 8 und drehen mit */
const SPIESS = [[1, 0.43], [5, 0.38], [8, 0.38]];
const aufSpiess = (c, s, fn) => SPIESS.forEach(([i, z], f) => { const w = winkel(s, AUSSEN, i, 0); c.save(); c.rotate(w); c.translate(0.93, 0); c.rotate(1.9 + 0.2 * zitter(s, i)); fn(z * (1 - weich(kahl(s, w) * 1.6)), f); c.restore(); });

// ---------- Gesicht: halb von vorn, Schnauze zeigt nach +x ----------
const schnauze = c => { c.moveTo(-0.5, 0.16); c.bezierCurveTo(-0.62, -0.42, -0.1, -0.56, 0.1, -0.32); c.bezierCurveTo(0.32, -0.52, 0.62, -0.32, 0.66, -0.04); c.quadraticCurveTo(0.78, 0.12, 1.06, 0.14); c.bezierCurveTo(1.18, 0.2, 1.12, 0.36, 1.0, 0.38); c.bezierCurveTo(0.76, 0.72, 0.3, 0.84, 0, 0.76); c.bezierCurveTo(-0.3, 0.7, -0.46, 0.46, -0.5, 0.16); c.closePath(); };
/** die Stacheln geben das Gesicht wie eine Blende frei, dabei wächst es */
function kopfRaum(c, s) {
  const o = offen(s), q = 0.75 + 0.25 * o; if (o < 0.03) return;
  c.save(); c.scale(seite(s), 1); if (o < 0.98) { circ(c, 0.25, 0.2, o * 1.1); c.clip(); }
  c.rotate(0.04 * zitter(s, 0)); c.scale(q, q); gesicht(c, s); c.restore();
  if (o < 0.98) { circ(c, 0.25 * seite(s), 0.2, o * 1.1); stroke(c, 0.09 * Math.min(1, (1 - o) * 4)); }
}
function auge(c, x, y, z, auf, w, blick) {
  if (auf < 0.2) { c.beginPath(); c.arc(x, y - z * 0.1, z * 0.75, 0.25, PI - 0.25); c.lineCap = "round"; stroke(c, 0.075); return; }
  const h = z * (1 + 0.25 * w), q = h * (0.74 - 0.24 * w), px = x + (0.16 + blick) * z;
  c.save(); form(c, () => ell(c, x, y, h * 0.92, h * 1.08 * auf), "#fff"); c.clip(); circ(c, px, y + 0.01, q); c.fillStyle = INK; c.fill();
  circ(c, px - q * 0.35, y - q * 0.4, q * 0.36); c.fillStyle = "#fff"; c.fill(); c.restore();
}
function gesicht(c, s) {
  const w = schreck(s), auf = Math.max(blinzel(s.t), w), blick = 0.14 * Math.sin(s.t * 1.3) * (1 - w), nase = 0.02 * Math.sin(s.t * 6);
  form(c, () => schnauze(c), "#ffe7c2");
  for (const [x, y, q] of [[-0.42, -0.36, -0.5], [0.52, -0.38, 0.5]]) { form(c, () => ell(c, x, y, 0.18, 0.19, q), "#f0a06a"); form(c, () => ell(c, x, y + 0.02, 0.09, 0.1, q), "#ff8f86", 0); }
  c.beginPath(); ell(c, -0.24, 0.32, 0.13, 0.09); ell(c, 0.62, 0.24, 0.09, 0.07); c.fillStyle = "#ff9a86"; c.fill();
  auge(c, -0.12, 0, 0.21, auf, w, blick); auge(c, 0.4, -0.03, 0.185, auf, w, blick);
  if (w > 0.4) form(c, () => ell(c, 0.52, 0.5, 0.1, 0.11), "#c8354a", 0.04); else { c.beginPath(); c.arc(0.48, 0.32, 0.22, 0.5, 2.1); c.lineCap = "round"; stroke(c, 0.065); }
  form(c, () => ell(c, 1.06, 0.2 + nase, 0.14, 0.125), "#2a1a2c", 0.02); circ(c, 1.01, 0.15 + nase, 0.045); c.fillStyle = "#fff"; c.fill();
  // Pfötchen halten sich am Gesichtsrand fest, beim Schreck gehen sie hoch
  for (const x of [-0.16, 0.3]) form(c, () => ell(c, x, 0.77 - 0.1 * w, 0.14, 0.11), "#e08a5c");
}

const IGEL = {
  idee: "Stachelkugel, die spitze Schnauze schaut heraus", shade: false,
  path(c, r, s) {
    c.save(); c.scale(r, r); const o = offen(s); if (o > 0.6) ell(c, (0.68 + 0.26 * o) * seite(s), 0.23, 0.27, 0.2); c.rotate(s.a); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU);
    for (let i = 0; i < AUSSEN.n; i++) { const w = winkel(s, AUSSEN, i, 0); c.save(); c.rotate(w); stachelPfad(c, AUSSEN.a, laenge(s, AUSSEN, i, 0), AUSSEN.br); c.restore(); }
    aufSpiess(c, s, (z, f) => { if (z > 0) { c.scale(z, z); c.moveTo(0, -1); blattPfad(c, f); } }); c.restore();
  },
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = "round"; c.save(); c.rotate(s.a); c.fillStyle = "#54281b"; c.fillRect(-1.5, -1.5, 3, 3);
    REIHEN.forEach((q, k) => { for (let i = 0; i < q.n; i++) stachel(c, q, winkel(s, q, i, k), laenge(s, q, i, k)); });
    aufSpiess(c, s, (z, f) => blatt(c, 0, 0, z, 0, f));
    c.restore(); c.beginPath(); c.arc(0, 0, 1.2, 0.35, 2.3); c.lineWidth = 0.55; c.strokeStyle = "rgba(20,5,40,.22)"; c.stroke();
    kopfRaum(c, s); c.restore();
  },
  over(c, r, s) { // beim Treffer stieben Blätter ab
    const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return; const e = 1 - (1 - u) ** 3;
    for (let i = 0; i < 5; i++) { const w = i * TAU / 5 - 0.6 + u * 0.7, d = r * (1.05 + (0.24 + 0.1 * (i % 2)) * e); blatt(c, Math.cos(w) * d, Math.sin(w) * d, r * (0.17 + 0.05 * (i % 2)) * Math.min(1, u * 6 + 0.3, (1 - u) * 2.5), i * 2 + u * 6, i); }
  },
  trail(c, pts, r, t) {
    for (const p of pts) {
      const u = p.age / DAUER; if (p.id % 3 || u >= 1 || p.k < 0.02) continue;
      const n = p.id / 3, h = hash(n * 3.1), kipp = Math.cos(t * 7 + n * 1.9); c.save(); c.globalAlpha *= klemm(p.k * (1 - u) * 2.4);
      blatt(c, p.x + Math.sin(u * 5 + n) * r * 0.35, p.y + (h - 0.5) * r * 1.5 + u * u * r * 0.9, r * (0.4 + 0.14 * h) * (1 - 0.35 * u), n * 1.7 + u * 4, n, (kipp < 0 ? -1 : 1) * Math.max(0.55, Math.abs(kipp))); c.restore();
    }
  },
};

export const varianten = [IGEL];
