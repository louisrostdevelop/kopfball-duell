// Zaubertrank: Glaskolben mit zwei schwappenden Farben, darin schläft ein Stern, den der Treffer weckt; Spur aus Trank, Blasen und Sternen
import { INK, ballBand, ballPunkte, bei, box, circ, clamp, ell, fuellen, glow, hash, inside, shape, smooth, star, strich, trefferFeder, trefferFlug } from "../../zeichnen.js";

const PINK = "#ff5fae", LILA = "#7a3ff0", GRUEN = "#8fe83a", GELB = "#ffe04d", GLAS = "#a9dcf5";
const BAUCH = 0.98, MITTE = 0.06, HALS = 0.27;

const wucht = s => (s.hit < 0.7 ? Math.exp(-s.hit * 5) : 0);
const kippen = s => clamp(-s.vx * 0.0006, -0.35, 0.35) + 0.08 * Math.sin(s.t * 2.3) + 0.3 * trefferFeder(s, 26);
const bogen = (c, d, von, bis, breite, farbe) => { c.beginPath(); c.arc(0, 0, d, von, bis); strich(c, breite, farbe); };
function blase(c, x, y, q, farbe, kante = INK) {
  shape(c, ell(x, y, q), farbe, kante, q * 0.22); circ(c, x - q * 0.34, y - q * 0.36, q * 0.26); fuellen(c, "#fff", 0);
}

/** Glas aus einem Stück, Hals nach oben; e = nach innen versetzt */
function glas(c, r, e = 0) {
  const R = (BAUCH - e) * r, h = (HALS - e) * r, x = Math.sin(0.44) * R, y = MITTE * r - Math.cos(0.44) * R;
  c.moveTo(x, y); c.arc(0, MITTE * r, R, 0.44 - Math.PI / 2, 1.5 * Math.PI - 0.44); c.quadraticCurveTo(-h, y - r * 0.04, -h, -r * 0.97);
  c.lineTo(-h, -r * 1.08); c.lineTo(h, -r * 1.08); c.lineTo(h, -r * 0.97); c.quadraticCurveTo(h, y - r * 0.04, x, y); c.closePath();
}
const lippe = r => box(-r * 0.4, -r * 1.14, r * 0.8, r * 0.15, r * 0.07);
const korken = (r, s) => box(-r * 0.22, -r * (1.33 + wucht(s) * 0.2), r * 0.44, r * 0.31, r * 0.1);

/** Flüssigkeit von der Höhe hoch (in r) bis unten; beim Treffer schwappt die Oberfläche */
function saft(c, r, s, hoch, kipp, phase, farbe) {
  const w = wucht(s), welle = 0.045 + w * 0.09;
  c.beginPath(); c.moveTo(-r * 1.5, r * 1.5);
  for (let i = 0; i <= 16; i++) {
    const x = (i / 8 - 1) * 1.5; c.lineTo(x * r, (hoch - w * 0.06 + x * kipp + welle * Math.sin(x * 4.2 + s.t * 5 + phase)) * r);
  }
  c.lineTo(r * 1.5, r * 1.5); c.closePath(); fuellen(c, farbe, 0);
}
/** In Ruhe Pink über Lila; nach dem Treffer steigt Grün von unten auf und sinkt wieder, so lange ohne Lila: nie mehr als zwei Farben */
function fuellung(c, r, s) {
  const kipp = kippen(s), gruen = smooth(s.hit / 0.16) * (1 - smooth((s.hit - 0.4) / 0.24)), h = 1.25 - gruen * 1.75;
  const lila = 0.26 + 0.9 * (1 - smooth((s.hit - 0.5) / 0.3));
  saft(c, r, s, -0.5, kipp, 0, "#ffd0ea"); saft(c, r, s, -0.41, kipp, 0, PINK);
  if (lila < 1.1) { saft(c, r, s, lila, -kipp * 0.5, 2, "#b98aff"); saft(c, r, s, lila + 0.08, -kipp * 0.5, 2, LILA); }
  if (gruen > 0) { saft(c, r, s, h, kipp, 0, "#f3ffc2"); saft(c, r, s, h + 0.09, kipp, 0, GRUEN); }
}
/** Mitte des Bauchs: kreist mit dem Hals um die Ballmitte */
const bauchMitte = (r, s) => [-Math.sin(s.a) * MITTE * r, Math.cos(s.a) * MITTE * r];
/** Leuchtstern: schläft, beim Treffer wacht er kurz auf */
function leuchtstern(c, r, s) {
  const wach = clamp((0.62 - s.hit) * 8, 0, 1), q = r * (0.6 + 0.015 * Math.sin(s.t * 3) + wucht(s) * 0.07), [x, my] = bauchMitte(r, s);
  const y = my + r * (0.03 + 0.025 * Math.sin(s.t * 2));
  glow(c, x, y, r * 0.85, "255,246,180", 0.95);
  bei(c, x, y, Math.sin(s.t * 1.5) * 0.12 + 0.3 * trefferFeder(s, 30), q, () => {
    c.beginPath(); star(0, 0, 0.52, 1)(c); strich(c, 0.34, INK); strich(c, 0.15, GELB); fuellen(c, GELB, 0);
    for (const d of [-1, 1]) {
      c.beginPath();
      if (wach < 0.3) { c.arc(d * 0.27, -0.06, 0.15, 0.15, Math.PI - 0.15); strich(c, 0.12, INK); continue; }
      c.ellipse(d * 0.25, 0, 0.13, 0.2 * wach, 0, 0, 7); fuellen(c, INK, 0); circ(c, d * 0.25 - 0.04, -0.07, 0.055); fuellen(c, "#fff", 0);
    }
    if (wach < 0.3) { c.beginPath(); c.arc(0, 0.2, 0.1, 0.2, Math.PI - 0.2); strich(c, 0.1, INK); } else { circ(c, 0, 0.32, 0.1); fuellen(c, INK, 0); }
  });
}
const mitgedreht = (c, s, fn) => bei(c, 0, 0, s.a, 1, fn);

export default {
  umfang: [-1.08, -1.53, 0.98, 1.16],
  shade: false, wobble: true,
  path(c, r, s) { mitgedreht(c, s, () => { glas(c, r); lippe(r)(c); korken(r, s)(c); }); },
  draw(c, r, s) {
    c.lineCap = c.lineJoin = "round";
    mitgedreht(c, s, () => shape(c, k => glas(k, r), "#5aa9dc", null));
    inside(c, k => mitgedreht(k, s, () => glas(k, r, 0.09)), () => {
      c.fillStyle = GLAS; c.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
      fuellung(c, r, s);
      for (let i = 0; i < 5; i++) {
        const u = (s.t * (0.4 + 0.1 * i) + i * 0.37) % 1, x = [-0.6, 0.55, -0.4, 0.68, 0.3][i] + 0.04 * Math.sin(s.t * 5 + i);
        blase(c, x * r, (0.8 - u * 1.1) * r, r * [0.1, 0.08, 0.06][i % 3] * Math.min(1, u * 5, (1 - u) * 6), "rgba(255,255,255,.35)", "#fff");
      }
      leuchtstern(c, r, s);
    });
    mitgedreht(c, s, () => {
      c.beginPath(); glas(c, r); strich(c, r * 0.1, INK);
      shape(c, korken(r, s), "#dd9a52", INK, r * 0.09);
      shape(c, lippe(r), "#d8f3ff", INK, r * 0.09); shape(c, box(-r * 0.31, -r * 1.1, r * 0.28, r * 0.05, r * 0.025), "#fff", null);
    });
    bei(c, ...bauchMitte(r, s), 0, 1, () => { bogen(c, r * 0.79, 3.55, 4.15, r * 0.1, "#fff"); bogen(c, r * 0.79, 4.4, 4.42, r * 0.1, "#fff"); });
  },
  over(c, r, s) { // Blubbern schießt aus dem Hals
    trefferFlug(s, (u, weg, gr) => {
      for (let i = 0; i < 7; i++) {
        const w = s.a - Math.PI / 2 + (i / 6 - 0.5) * 1.5, d = r * (1.2 + (0.35 + 0.45 * hash(i + 5)) * weg);
        blase(c, Math.cos(w) * d, Math.sin(w) * d - r * 0.2 * u * u, r * [0.16, 0.11, 0.08][i % 3] * gr, i % 3 === 2 ? "#fff" : GRUEN);
      }
    });
  },
  trail(c, pts, r, t) { // Schwapp aus Trank, darauf dicht Blasen und Sterne, zum Kolben hin größer
    c.lineCap = c.lineJoin = "round";
    const breite = b => (u, p) => r * p.k * (b * (1 - u) + 0.1 * Math.sin(p.id * 0.7) * (1 - u));
    for (const [b, farbe] of [[0.95, INK], [0.8, LILA], [0.45, PINK]]) ballBand(c, pts, breite(b), () => farbe);
    ballPunkte(pts, 1, (p, u) => {
      const seite = [-0.62, 0.55, -0.15, 0.72, -0.45, 0.25, 0.65][p.id % 7], gr = p.k * Math.min(1, (1 - u) * 1.25);
      const x = p.x + Math.sin(t * 6 + p.id) * r * 0.07, y = p.y + (seite * 0.75 * (1 - u * 0.4) - u * 0.25) * r;
      if (p.id % 4) { blase(c, x, y, r * [0.19, 0.24, 0.16, 0.27, 0.13][p.id % 5] * gr, p.id % 2 ? "#ff9fd0" : "#b98aff"); return; }
      c.beginPath(); star(x, y, r * 0.2 * gr, r * 0.42 * gr, 5, t * 2 + p.id)(c); strich(c, r * 0.14 * gr, INK); fuellen(c, "#fff6a8", 0);
    });
  },
};
