// Igel: rollt als Stachelkugel, in Ruhe oder beim Schreck nach einem Treffer schaut das Gesicht heraus; Spur aus Herbstblättern
import { TAU, ballForm, ballPunkte, ballPupille, bei, blinzeln, ell, hash, mitDeckkraft, ovalPfad, smooth, strich, stroke, trefferFlug, trefferStoss } from "../../zeichnen.js";

const TREFFER = 0.5;
/** 0 = Stachelkugel, 1 = Gesicht ganz draußen */
const offen = s => smooth(1.5 * Math.max(1 - smooth((Math.hypot(s.vx, s.vy) - 60) / 220), trefferStoss(s)));
const zittern = (s, i) => (s.hit < TREFFER ? Math.sin(s.hit * 45 + i * 2.3) * (1 - s.hit / TREFFER) : 0);
const seite = s => (s.vx < -20 ? -1 : 1);

// Stacheln in drei Reihen: n Stück vom Abstand a bis zur Spitze b, halbe Breite dick
const AUSSEN = { n: 9, a: 0.55, b: 1.31, dick: 0.35, kontur: 0.05, farbe: "#a3562a", hell: "#d8843c", spitze: "#ffdc9c" };
const REIHEN = [
  AUSSEN, { n: 7, a: 0.2, b: 0.93, dick: 0.31, kontur: 0.035, farbe: "#7d3f24", hell: "#a4582e", spitze: "#ffbd6b" },
  { n: 4, a: 0, b: 0.5, dick: 0.24, kontur: 0.02, farbe: "#6b3520", hell: "#824527", spitze: "#f5a452" },
];
/** Vorn unten, wo das Gesicht herausschaut, legen sich die Stacheln an: 0 = frei, 1 = angelegt */
const angelegt = (s, w) => offen(s) * smooth((Math.cos(w + s.a - (seite(s) > 0 ? 0.95 : Math.PI - 0.95)) + 0.05) / 0.5);
const laenge = (s, q, w, i) => q.b + 0.05 * zittern(s, i) - (q === AUSSEN ? 0.36 * angelegt(s, w) : 0);
const stachelPfad = (c, { a, dick }, b) => {
  c.moveTo(a, -dick); c.quadraticCurveTo((a + b) / 2, -dick * 0.7, b, dick * 0.45);
  c.quadraticCurveTo((a + b) / 2, dick * 1.1, a, dick); c.closePath();
};
/** Ruft fn(b) je Stachel der Reihe q auf, gedreht in seine Richtung; b = Abstand der Spitze */
const jeStachel = (c, s, q, fn) => {
  for (let i = 0; i < q.n; i++) { const w = (i + q.b) * TAU / q.n + 0.05 * zittern(s, i); bei(c, 0, 0, w, 1, () => fn(laenge(s, q, w, i))); }
};
function stachel(c, q, b) {
  ballForm(c, () => stachelPfad(c, q, b), q.farbe, q.kontur); c.clip();
  ballForm(c, () => { c.moveTo(q.a, -q.dick); c.lineTo(b, -q.dick); c.lineTo(b, q.dick * 0.4); c.lineTo(q.a, -q.dick * 0.1); }, q.hell, 0);
  c.fillStyle = q.spitze; c.fillRect(b - (q.b - q.a) * 0.3, -1, 1, 2);
}

const LAUB = [["#f0333f", "#9c1430"], ["#ff8a1f", "#c04a08"], ["#b5d334", "#6a8a18"]];
const blattPfad = c => { for (const q of [-1, 1]) { c.moveTo(0, -1.05); c.bezierCurveTo(q * 0.85, -0.5, q * 0.75, 0.35, 0, 0.62); } };
/** Blatt der Größe z mit weißem Aufkleber-Rand; breite unter 1: es kippt beim Fallen */
function blatt(c, x, y, z, rot, sorte, breite = 1) {
  const [farbe, ader] = LAUB[sorte % 3];
  bei(c, x, y, rot, z * breite, () => {
    c.lineJoin = c.lineCap = "round"; c.beginPath(); blattPfad(c); strich(c, 0.62, "#fff");
    c.beginPath(); c.moveTo(0, 0.4); c.lineTo(0.12, 0.95); stroke(c, 0.26);
    ballForm(c, blattPfad, farbe, 0.13);
    c.beginPath(); c.moveTo(0, -0.62); c.lineTo(0, 0.5); strich(c, 0.13, ader);
  }, z);
}
// Gesicht halb von vorn, die Schnauze zeigt nach +x
const kopfPfad = c => {
  c.moveTo(-0.5, 0.16); c.bezierCurveTo(-0.62, -0.42, -0.1, -0.56, 0.1, -0.32); c.bezierCurveTo(0.32, -0.52, 0.62, -0.32, 0.66, -0.04);
  c.quadraticCurveTo(0.78, 0.12, 1.06, 0.14); c.bezierCurveTo(1.18, 0.2, 1.12, 0.36, 1, 0.38); c.bezierCurveTo(0.76, 0.72, 0.3, 0.84, 0, 0.76);
  c.bezierCurveTo(-0.3, 0.7, -0.46, 0.46, -0.5, 0.16); c.closePath();
};
function auge(c, x, y, z, lid, angst, blick) {
  if (lid < 0.2) { c.beginPath(); c.arc(x, y - z * 0.1, z * 0.75, 0.25, Math.PI - 0.25); stroke(c, 0.075); return; }
  const h = z * (1 + 0.25 * angst);
  c.save(); ballForm(c, ell(x, y, h * 0.92, h * 1.08 * lid), "#fff"); c.clip();
  ballPupille(c, x + (0.16 + blick) * z, y + 0.01, h * (0.74 - 0.24 * angst)); c.restore();
}
function gesicht(c, s) {
  const angst = trefferStoss(s), lid = Math.max(blinzeln(s.t, 3.1), angst);
  const blick = 0.14 * Math.sin(s.t * 1.3) * (1 - angst), nase = 0.025 * Math.sin(s.t * 6);
  ballForm(c, kopfPfad, "#ffe7c2");
  for (const x of [-0.42, 0.52]) { ballForm(c, ell(x, -0.38, 0.2), "#f0a06a"); ballForm(c, ell(x, -0.36, 0.105), "#ff8f86", 0); }
  ballForm(c, () => { ovalPfad(c, -0.24, 0.32, 0.13, 0.09); ovalPfad(c, 0.62, 0.24, 0.09, 0.07); }, "#ff9a86", 0);
  auge(c, -0.12, 0, 0.21, lid, angst, blick); auge(c, 0.4, -0.03, 0.185, lid, angst, blick);
  if (angst > 0.4) ballForm(c, ell(0.62, 0.45, 0.1, 0.11), "#c8354a", 0.04);
  else { c.beginPath(); c.arc(0.48, 0.32, 0.22, 0.5, 2.1); stroke(c, 0.065); }
  ballForm(c, ell(1.06, 0.2 + nase, 0.14, 0.125), "#2a1a2c", 0.02); ballForm(c, ell(1.01, 0.15 + nase, 0.045), "#fff", 0);
  for (const x of [-0.22, 0.25]) {   // Pfoten mit je zwei Zehenkerben
    ballForm(c, ell(x, 0.74, 0.19, 0.14), "#8a4a34", 0.045);
    c.beginPath(); for (const k of [-0.06, 0.06]) { c.moveTo(x + k, 0.61); c.lineTo(x + k, 0.72); } stroke(c, 0.045);
  }
}

export default {
  shade: false,
  path(c, r, s) {
    const o = offen(s); c.save(); c.scale(r, r);
    ovalPfad(c, (0.14 + 0.8 * o) * seite(s), 0.23, 0.27 * o, 0.2 * o);   // Nase
    c.rotate(s.a); ovalPfad(c, 0, 0, 1); jeStachel(c, s, AUSSEN, b => stachelPfad(c, AUSSEN, b)); c.restore();
  },
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; c.fillStyle = "#54281b"; c.fillRect(-1.5, -1.5, 3, 3);
    c.save(); c.rotate(s.a); for (const q of REIHEN) jeStachel(c, s, q, b => stachel(c, q, b)); c.restore();
    c.beginPath(); c.arc(0, 0, 1.2, 0.35, 2.3); strich(c, 0.55, "rgba(20,5,40,.22)");
    // Das Gesicht wächst zwischen den Stacheln heraus
    const o = offen(s); if (o > 0.03) bei(c, 0.25 * seite(s), 0.2, 0.04 * zittern(s, 0), o * seite(s), () => { c.translate(-0.25, -0.2); gesicht(c, s); }, o);
    c.restore();
  },
  over(c, r, s) {
    trefferFlug(s, (u, weg, gr) => [-2.5, -1.35, -0.3].forEach((w, i) => {
      const d = r * (1.2 + 0.4 * weg); blatt(c, Math.cos(w) * d, Math.sin(w) * d + r * 0.2 * u * u, r * 0.24 * gr, i * 2 + u * 6, i);
    }), TREFFER);
  },
  trail(c, pts, r, t) {
    ballPunkte(pts, 4, (p, u) => {
      const n = p.id / 4, h = hash(n * 3.1), kipp = Math.cos(t * 7 + n * 1.9), breite = Math.sign(kipp) * Math.max(0.55, Math.abs(kipp));
      const x = p.x + Math.sin(u * 5 + n) * r * 0.35, y = p.y + (h - 0.5) * r * 1.5 + u * u * r * 0.9;
      mitDeckkraft(c, p.k * (1 - u) * 2.4, () => blatt(c, x, y, r * (0.42 + 0.14 * h) * (1 - 0.35 * u), n * 1.7 + u * 4, n, breite));
    });
  },
};
