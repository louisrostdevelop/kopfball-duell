// Kürbislaterne: ein Flämmchen wohnt im Mund, die Rippen rollen um das ruhige Gesicht, beim Treffer schleudert Glut den Deckel hoch
import { INK, TAU, ballBand, ballBlick, ballPunkte, ballPupille, ballSchattierung, bei, blinzeln, clamp, ell, fuellen, glow, inside, shape, strich, trefferFeder, trefferFlug, trefferStoss } from "../../zeichnen.js";

const PI = Math.PI, HAUT = "#fb7d1a", HELL = "#ffa53c", TIEF = "#dd500e", RILLE = "#a23208", INNEN = "#5a0f26", LICHT = "#ffd948", GRUEN = "#6cc93f";
const LAUB = ["#ff7a1a", "#e2401c", "#ffc02e", GRUEN], RIPPEN = 8, BAHN = TAU / RIPPEN;
// Alles in Ballradien. Schnitt des Deckels: halbe Breite und Höhe
const KX = 0.66, KY = -0.75;

/** In Ruhe hüpft das Flämmchen, alle 2,6 s so hoch, dass es den Deckel anstupst */
const stups = t => Math.max(0, Math.sin(clamp(t % 2.6 - 1, 0, 0.5) * TAU));
/** Wie weit der Deckel offen ist, 0 bis 1: hoher Sprung beim Treffer, dann ein kleiner Nachhüpfer */
const offen = s => Math.max(1.5 * Math.abs(trefferFeder(s, 10, 3, PI / 5)), 0.3 * stups(s.t));
/** Form aus Punkten: [x, y] Linie, [cx, cy, x, y] Bogen; Teil eines größeren Pfads */
const form = punkte => c => {
  c.moveTo(...punkte[0]);
  for (const p of punkte) if (p.length > 2) c.quadraticCurveTo(...p); else c.lineTo(...p);
  c.closePath();
};
const BLATT = form([[0, 1.3], [0, 0.7], [-0.45, 0.6, -0.5, 0.2], [-0.85, 0, -1, -0.5], [-0.75, -0.75, -0.36, -0.55], [-0.3, -0.85, 0, -1.25],
  [0.3, -0.85, 0.36, -0.55], [0.75, -0.75, 1, -0.5], [0.85, 0, 0.5, 0.2], [0.45, 0.6, 0, 0.7]]);
const STIEL = form([[-0.27, -0.88], [-0.14, -0.97, -0.17, -1.06], [-0.15, -1.2, 0.06, -1.23], [0.18, -1.1], [0.06, -1, 0.22, -0.88]]);
const FLAMME = form([[-0.98, 0.1], [-1.05, -0.5, -0.8, -0.98], [-0.68, -0.6, -0.42, -0.72], [-0.26, -0.95, 0.04, -1.42], [0.14, -0.95, 0.48, -0.66],
  [0.66, -0.6, 0.78, -0.86], [1.08, -0.4, 0.98, 0.1], [0.9, 0.85, 0, 0.85], [-0.9, 0.85, -0.98, 0.1]]);

/** Umriss: Kerben zwischen den Rippen wandern mit, oben ist der Kürbis aufgeschnitten */
const koerper = a => form(Array.from({ length: 48 }, (_, i) => {
  const w = i / 48 * TAU, d = 0.95 + 0.065 * Math.abs(Math.cos((w - a) * RIPPEN / 2)) ** 0.6;
  return [Math.cos(w) * d, Math.max(Math.sin(w) * d, KY)];
}));
/** Oben gewölbt, unten der gezackte Schnitt: Deckel und Öffnung passen so genau aufeinander */
const haube = hoch => c => {
  c.moveTo(-KX, KY); c.ellipse(0, KY, KX, hoch, 0, PI, TAU);
  for (let i = 1; i < 8; i++) c.lineTo(KX * (1 - i / 4), KY + 0.06 * Math.sin(i * PI / 8) + (i % 2 ? 0.09 : 0));
  c.closePath();
};
const DECKEL = haube(0.27), OEFFNUNG = haube(0.2);
/** Der Deckel schwebt schräg über der Öffnung, dazwischen schlägt die Glut heraus */
const amDeckel = (c, s, fn) => bei(c, 0.1 * offen(s), KY - 0.5 * offen(s), -0.32 * offen(s), 1, () => { c.translate(0, -KY); fn(); });
const amBlatt = (c, s, fn) => bei(c, 0.36, -0.98, 1.3 + 0.7 * offen(s) + 0.12 * Math.sin(s.t * 2.3), 0.17, fn);
const inGlut = (c, s, fn) => bei(c, 0.04, KY + 0.1, 0.06 * Math.sin(s.t * 25), 0.4, fn, 0.02 + 0.48 * offen(s));

/** Rippen als Längenkreise: Schatten, Grat und Rille wandern mit dem Drehwinkel */
function rippen(c, a) {
  c.fillStyle = HAUT; c.fillRect(-1.2, -1.2, 2.4, 2.4);
  for (const [versatz, breit, farbe] of [[-0.37, 0.26, TIEF], [0.06, 0.36, HELL], [-0.5, 0.11, RILLE]]) for (let k = 0; k < RIPPEN; k++) {
    const w = (k + versatz) * BAHN + a, x = Math.sin(w) * 1.08, vorn = Math.cos(w);
    if (vorn > 0) { c.beginPath(); c.ellipse(0, 0, Math.abs(x), 1.08, 0, -PI / 2, PI / 2, x < 0); strich(c, breit * BAHN * vorn, farbe); }
  }
  ballSchattierung(c, 1.08, "rgba(110,20,40,.45)");
}
function blatt(c, farbe, rand) {
  if (rand) shape(c, BLATT, null, "#fff", 1.05);
  shape(c, BLATT, null, INK, 0.4); shape(c, BLATT, farbe, null);
  c.beginPath(); c.moveTo(0, 0.5); c.lineTo(0, -0.65); strich(c, 0.18, "rgba(255,255,255,.55)");
}
/** Flamme vom Radius 1 mit hellem Kern */
function feuer(c) {
  shape(c, FLAMME, "#ffa51c", "#ff5a12", 0.2);
  bei(c, 0, 0.16, 0, 0.74, () => shape(c, FLAMME, "#fff07a", null));
}
function flaemmchen(c, s) {
  const h = trefferStoss(s), hupf = Math.max(Math.abs(Math.sin(s.t * 3)) * 0.1, stups(s.t) * 0.22), [lx, ly] = ballBlick(s);
  const neigung = 0.13 * Math.sin(s.t * 4.4) - clamp(s.vx / 3000, -0.2, 0.2), zu = s.hit > 0.5 && blinzeln(s.t, 3.4) < 0.5;
  bei(c, 0, 0.6 - hupf, neigung, 0.34 + 0.05 * h - hupf * 0.25, () => {
    feuer(c);
    for (const d of [-1, 1]) bei(c, d * 0.38 + lx * 0.08, -0.12 + ly * 0.08, 0, 0.8, () => ballPupille(c, 0, 0, 0.26), zu ? 0.25 : 1.25);
    c.beginPath(); c.arc(0, 0.2, 0.26 + 0.08 * h, 0, PI); fuellen(c, INK, 0);
  }, 0.3 + 0.05 * h + hupf * 0.3);
}
function gesicht(c, s) {
  const h = trefferStoss(s), w = 0.68 + 0.08 * h, o = 0.06 - 0.03 * h, u = 0.74 + 0.06 * h;
  for (const d of [-1, 1]) {
    const auge = form([[d * 0.18, -0.13], [d * 0.45, -0.2 - 0.06 * h, d * 0.75, -0.11], [d * 0.45, -0.48 - 0.02 * h]]);
    shape(c, auge, null, INK, 0.16); shape(c, auge, LICHT, null);
  }
  const zahn = d => [[d * 0.4, o + 0.06], [d * 0.36, o + 0.2], [d * 0.22, o + 0.21], [d * 0.18, o + 0.08]];
  const mund = form([[-w, o - 0.04], ...zahn(-1), ...zahn(1).reverse(), [w, o - 0.04], [w * 0.92, u, 0, u], [-w * 0.92, u, -w, o - 0.04]]);
  shape(c, mund, null, INK, 0.13); shape(c, mund, INNEN, null);
  inside(c, mund, () => { glow(c, 0, 0.5, 0.75, "255,110,40", 0.5 + 0.25 * h); flaemmchen(c, s); });
}

export default {
  umfang: [-1.16, -1.41, 1.16, 1.16],
  shade: false,
  path: (c, r, s) => bei(c, 0, 0, 0, r, () => {
    koerper(s.a)(c); OEFFNUNG(c); inGlut(c, s, () => FLAMME(c));
    amDeckel(c, s, () => { DECKEL(c); STIEL(c); amBlatt(c, s, () => BLATT(c)); });
  }),
  under(c, r, s) { glow(c, 0, 0, r * 1.55, "255,196,60", 0.9 + 0.1 * Math.sin(s.t * 4.1)); },
  draw(c, r, s) {
    c.scale(r, r); c.lineJoin = c.lineCap = "round";
    rippen(c, s.a); gesicht(c, s);
    if (offen(s) > 0.02) { shape(c, OEFFNUNG, INNEN, INK, 0.1); inside(c, haube(2), () => inGlut(c, s, () => feuer(c))); }
    amDeckel(c, s, () => {
      shape(c, STIEL, "#7fa032", INK, 0.1); inside(c, DECKEL, () => rippen(c, s.a)); shape(c, DECKEL, null, INK, 0.1);
      shape(c, ell(-0.3, -0.87, 0.14, 0.05, -0.35), "rgba(255,255,255,.88)", null); amBlatt(c, s, () => blatt(c, GRUEN, false));
    });
  },
  over(c, r, s) { // drei ungleiche Blätter wirbeln davon: Richtung, Weite, Größe
    c.lineJoin = c.lineCap = "round";
    trefferFlug(s, (u, weg, gr) => [[-0.35, 0.75, 0.27], [3.5, 0.55, 0.2], [2.35, 0.62, 0.24]].forEach(([w, weit, z], i) => {
      const l = r * (0.95 + weit * weg);
      bei(c, Math.cos(w) * l, Math.sin(w) * l + r * 0.3 * u * u, w + (i % 2 ? -5 : 5) * weg, r * z * gr, () => blatt(c, LAUB[i], true));
    }));
  },
  trail(c, pts, r, t) { // züngelndes Feuerband in drei Farben, dazu Laub
    c.lineJoin = c.lineCap = "round";
    for (const [breit, lang, farbe] of [[0.95, 1, "#ff7a1c"], [0.6, 0.8, "#ffb92e"], [0.3, 0.55, "#fff3a8"]]) {
      ballBand(c, pts, (u, p) => r * breit * p.k * Math.max(0, 1 - u / lang) * (1 + 0.25 * Math.sin(p.id * 1.1 + t * 9)), () => farbe);
    }
    ballPunkte(pts, 7, (p, u) => {
      const i = p.id / 7, gr = p.k * Math.min(1, u * 6, (1 - u) * 2.5), y = p.y + (i % 2 ? 0.7 : -0.65) * r + u * r * 0.5;
      bei(c, p.x, y, i * 2.3 + u * 5, r * 0.36 * gr, () => blatt(c, LAUB[i % 4], true));
    });
  },
};
