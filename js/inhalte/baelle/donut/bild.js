// Donut: Naschkatze mit rosa Glasurhaube und Cremegesicht im Loch; Spur aus Glasur mit Streuseln und Pfotenabdrücken
import { INK, TAU, ballBand, ballBlick, ballPunkte, bei, blinzeln, circ, clamp, ell, fuellen, hash, mitDeckkraft, ovalPfad, poly, shape, strich, trefferFeder, trefferFlug } from "../../zeichnen.js";

const TEIG = "#d98526", TEIG_HELL = "#ffc56b", TEIG_DUNKEL = "#b8641a", ROSA = "#ff6fb5", BEERE = "#b8206c", CREME = "#fff6dc", INNENOHR = "#ffd3e6";
const BUNT = ["#ffe14d", "#3fd0ff", "#ffffff", "#7be06a", "#8b5cf6"];
// In Ballradien, wie alle Formen: rechtes Ohr vom Ring über die Spitze zum Scheitel: Start, dann je Stützpunkt und Endpunkt
const OHR = [[0.92, -0.39], [1.02, -0.8], [0.93, -1.08], [0.87, -1.21], [0.75, -1.14], [0.52, -1.0], [0.36, -0.933]];
const wippe = s => trefferFeder(s, 24, 5, 0.6);

/** Punkte des Ohrs auf Seite d; die Spitze wippt nach dem Treffer und bleibt im Flug zurück */
function ohr(s, d) {
  const w = wippe(s), zug = clamp(-s.vx * 0.00014, -0.07, 0.07);
  return OHR.map(([x, y], i) => (i > 1 && i < 5 ? [d * (x + w * 0.1) + zug, y + w * 0.13] : [d * x, y]));
}
const kurve = (c, p) => { for (let i = 1; i < p.length; i += 2) c.quadraticCurveTo(...p[i], ...p[i + 1]); };
function umriss(c, s) {
  c.arc(0, 0, 1, -0.4, Math.PI + 0.4); kurve(c, ohr(s, -1)); c.arc(0, 0, 1, -1.939, -1.203); kurve(c, ohr(s, 1).reverse()); c.closePath();
}
/** Haube über Ohren und Scheitel, dazu der umlaufende Rand aus weichen Wellen mit zwei Tropfnasen */
function glasur(c, s) {
  c.moveTo(-1.5, -1.5); c.lineTo(1.5, -1.5); c.lineTo(0.92, -0.39); c.quadraticCurveTo(0.9, -0.08, 0.6, -0.1);
  c.lineTo(-0.6, -0.1); c.quadraticCurveTo(-0.9, -0.08, -0.92, -0.39); c.closePath();
  const w = wippe(s), welle = i => { const a = i / 14 * TAU + s.a, d = i % 2 ? 0.74 - w * 0.03 : 0.85 + w * 0.03; return [Math.cos(a) * d, Math.sin(a) * d]; };
  for (let i = 0; i <= 14; i++) {
    const [x, y] = welle(i), [x2, y2] = welle(i + 1), mitte = [(x + x2) / 2, (y + y2) / 2];
    if (i) c.quadraticCurveTo(x, y, ...mitte); else c.moveTo(...mitte);
  }
  for (const [a, d] of [[s.a + 1.2, 0.8 + w * 0.05], [s.a + 2.55, 0.77 + w * 0.05]]) ovalPfad(c, Math.cos(a) * d, Math.sin(a) * d, 0.17, 0.1, a);
}
/** Bögen um die Ballmitte: [Abstand, von, bis, Breite, Farbe] */
const boegen = (c, ...liste) => { for (const [d, von, bis, breite, farbe] of liste) { c.beginPath(); c.arc(0, 0, d, von, bis); strich(c, breite, farbe); } };
function streusel(c, x, y, rot, l, farbe, rand) {
  const dx = Math.cos(rot) * l * 0.34, dy = Math.sin(rot) * l * 0.34;
  c.lineCap = "round"; c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x + dx, y + dy); strich(c, l * 0.84, rand); strich(c, l * 0.56, farbe);
}
function pfote(c, x, y, q) {
  c.beginPath(); ovalPfad(c, x, y + q * 0.4, q * 0.8, q * 0.6);
  for (const k of [-1, 0, 1]) ovalPfad(c, x + k * q * 0.85, y - q * (k ? 0.45 : 0.8), q * 0.36);
  fuellen(c, BEERE, 0);
}
/** Cremegesicht: blinzelt in Ruhe, kneift beim Treffer die Augen zu */
function gesicht(c, s) {
  const x0 = ballBlick(s)[0] * 0.05, y0 = -0.09, kneift = s.hit < 0.28, zu = blinzeln(s.t, 2.7) < 0.5;
  for (const d of [-1, 1]) {
    const x = x0 + d * 0.205; shape(c, ell(d * 0.31 + x0 * 0.4, 0.12, 0.09, 0.065), "#ff7dbb", null);
    c.beginPath();
    if (kneift) { c.moveTo(x + d * 0.11, y0 - 0.11); c.lineTo(x - d * 0.08, y0); c.lineTo(x + d * 0.11, y0 + 0.11); strich(c, 0.09, INK); }
    else if (zu) { c.arc(x, y0 - 0.03, 0.11, 0.3, Math.PI - 0.3); strich(c, 0.08, INK); }
    else { shape(c, ell(x, y0, 0.14, 0.18), INK, null); shape(c, ell(x - 0.04, y0 - 0.07, 0.062), "#fff", null); }
  }
  c.beginPath(); c.moveTo(x0 - 0.16, 0.17); c.quadraticCurveTo(x0 - 0.07, 0.32, x0, 0.17); c.quadraticCurveTo(x0 + 0.07, 0.32, x0 + 0.16, 0.17); strich(c, 0.075, INK);
  shape(c, ell(x0, 0.14, 0.07, 0.05), "#f0408f", null);
}

export default {
  shade: 0.22, wobble: true,
  path(c, r, s) { bei(c, 0, 0, 0, r, () => umriss(c, s)); },
  draw(c, r, s) {
    bei(c, 0, 0, 0, r, () => {
      c.lineCap = c.lineJoin = "round";
      c.fillStyle = TEIG; c.fillRect(-1.5, -1.5, 3, 3);
      boegen(c, [0.95, 0.3, 2.5, 0.12, TEIG_DUNKEL], [0.9, 2.7, 3.6, 0.06, TEIG_HELL]);
      c.beginPath(); glasur(c, s); strich(c, 0.1, BEERE); fuellen(c, ROSA, 0);
      for (const d of [-1, 1]) {
        const [x, y] = ohr(s, d)[3]; shape(c, poly([[x * 0.98, y + 0.2], [d * 0.82, -0.66], [d * 0.6, -0.84]]), INNENOHR, INNENOHR, 0.07);
      }
      boegen(c, [0.86, 4.5, 4.85, 0.07, "#fff"], [0.86, 5.05, 5.06, 0.07, "#fff"]);
      for (let i = 0; i < 4; i++) {
        const w = (i + 0.25 * hash(i)) / 4 * TAU + s.a, d = 0.75 + wippe(s) * (i % 2 ? 0.04 : -0.04);
        streusel(c, Math.cos(w) * d, Math.sin(w) * d, w + 0.9 + hash(i + 4) * 1.4 + wippe(s), 0.24, BUNT[i % 5], BEERE);
      }
      const k = (1 + 0.16 * trefferFeder(s, 38, 7, 0.6)) ** 0.75; // gleicht das Wabbeln des Balls zum größten Teil aus, damit das Gesicht nicht schmal wird
      bei(c, 0, 0, 0, 1 / k, () => {
        circ(c, 0, 0, 0.64); fuellen(c, TEIG, 0); strich(c, 0.05, BEERE);
        boegen(c, [0.59, 0.2, 2.2, 0.06, TEIG_HELL], [0.59, 3.5, 5.2, 0.06, TEIG_DUNKEL]);
        circ(c, 0, 0, 0.54); fuellen(c, CREME, 0); strich(c, 0.06, INK); bei(c, 0, 0, 0, 1.17, () => gesicht(c, s));
      }, k);
      shape(c, p => umriss(p, s), null, INK, 0.09);
    });
  },
  under(c, r, s) { // Streusel springen hinter dem Donut hervor
    trefferFlug(s, (u, weg, gr) => {
      for (let i = 0; i < 7; i++) {
        const w = (i + 0.5 * hash(i + 2)) / 7 * TAU + 0.3, d = r * (0.9 + (0.75 + 0.25 * hash(i + 9)) * weg);
        streusel(c, Math.cos(w) * d, Math.sin(w) * d + r * 0.4 * u * u, w + (i % 2 ? 6 : -6) * u, r * 0.27 * gr, BUNT[i % 5], INK);
      }
    });
  },
  trail(c, pts, r) { // Band aus Glasur, darauf im Wechsel Streusel und Pfotenabdrücke
    for (const [farbe, breite] of [[BEERE, 1], [ROSA, 0.8], [CREME, 0.26]]) ballBand(c, pts, (u, p) => breite * r * p.k * (1 - u), () => farbe);
    ballPunkte(pts, 4, (p, u) => mitDeckkraft(c, p.k * (0.8 - u) * 3, () => {
      const q = r * 0.34 * (1 - u * 0.7);
      if (p.id % 8 === 0) { pfote(c, p.x, p.y, q); return; }
      for (const k of [-1, 0, 1]) streusel(c, p.x + k * q * 1.3, p.y + (k ? k * 0.5 : -1.1) * q, p.id * 0.9 + k, q, BUNT[(p.id / 4 + k + 5) % 5], BEERE);
    }));
  },
};
