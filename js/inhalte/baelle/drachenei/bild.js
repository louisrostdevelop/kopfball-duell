// Drachenei: Drachenbaby im aufgebrochenen Ei, lupft ab und zu den Schalenhut; beim Treffer springt der Hut hoch. Spur aus Feuer
import { INK, TAU, ballBand, ballBlick, ballPunkte, ballPupille, bei, blinzeln, ell, fuellen, inside, ovalPfad, poly, shape, strich, trefferFlug } from "../../zeichnen.js";

// Alle Formen in Ballradien; wenige große Teile, denn im Spiel ist der Ball nur rund 30 Pixel groß
const GRUEN = "#79ee92", BAUCH = "#d6fbc9", LILA = "#a566ff", SCHATTEN = "#8143e8", DUNKEL = "#4a1f8f", INNEN = "#ffeec2", KONTUR = 0.09;
const HORN = [[0.6, -0.7], [0.88, -0.76], [1.1, -1.06], [1.3, -0.5], [0.94, -0.2]];
// Links läuft das Horn rückwärts: gleicher Umlaufsinn auf beiden Seiten, sonst entstehen im Umriss Löcher
const HOERNER = [HORN, HORN.map(([x, y]) => [-x, y]).reverse()];
const splitter = poly([[-1, 0.6], [-0.3, -1], [1, -0.1], [0.4, 0.8]]);
const BRUCH_OBEN = [[0.96, -0.42], [0.48, -0.8], [0, -0.55], [-0.48, -0.8], [-0.96, -0.42]], BRUCH_UNTEN = [[-0.46, 0.86], [0, 0.74], [0.46, 0.86]];
const kamm = poly([[-0.7, -0.72], [-0.56, -1.38], [-0.22, -1.1], [0, -1.56], [0.22, -1.1], [0.56, -1.38], [0.7, -0.72]]);

/** Flammenzunge, Spitze nach rechts */
const tropfen = c => {
  c.moveTo(2, 0); c.quadraticCurveTo(0.7, -0.95, -0.2, -0.8); c.arc(-0.2, 0, 0.8, -Math.PI / 2, Math.PI / 2, true); c.quadraticCurveTo(0.7, 0.95, 2, 0);
};

/** Wie weit der Hut offen ist, 0 bis 1: springt beim Treffer hoch und federt nach, in Ruhe wippt er alle paar Sekunden */
function offen(s) {
  if (s.hit < 0.42) return Math.sin((s.hit / 0.42) ** 0.6 * Math.PI);
  if (s.hit < 0.56) return 0.16 * Math.sin((s.hit - 0.42) / 0.14 * Math.PI);
  const u = s.t % 2.6; return u > 1.1 && u < 1.8 ? 0.3 * Math.sin((u - 1.1) / 0.7 * Math.PI) ** 2 : 0;
}
const amHut = (c, s, fn) => bei(c, 0, -offen(s) * 0.45, offen(s) * 0.12, 1, fn);
const hoerner = c => { for (const [a, b, d, e, f] of HOERNER) { c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.quadraticCurveTo(...e, ...f); c.closePath(); } };
const kuppel = c => { c.moveTo(-0.91, -0.42); c.bezierCurveTo(-0.8, -0.86, -0.45, -1.12, 0, -1.12); c.bezierCurveTo(0.45, -1.12, 0.8, -0.86, 0.91, -0.42); };
/** Schalenteile; e verschiebt die Bruchkante zur Öffnung hin */
const hut = (c, e) => { kuppel(c); for (const [x, y] of BRUCH_OBEN) c.lineTo(x, y + e); c.closePath(); };
const napf = (c, e) => { const w = 0.5 - e * 1.1; c.arc(0, 0, 1, w, Math.PI - w); for (const [x, y] of BRUCH_UNTEN) c.lineTo(x, y - e); c.closePath(); };
/** Kugel mit dem dunklen Eiinneren, das zwischen Napf und Hut aufgeht */
const koerper = (c, s) => { ovalPfad(c, 0, 0, 1); ovalPfad(c, 0, -0.35 - offen(s) * 0.44, 0.9, 0.45); };
function gesicht(c, s) {
  const h = offen(s), [lx, ly] = ballBlick(s), q = 0.31 * (1 + h * 0.1), zu = s.hit > 0.6 && blinzeln(s.t, 2.6) < 0.5;
  shape(c, ell(0, 0.05, 0.97, 0.88), GRUEN, null); shape(c, ell(0, 0.4, 0.5, 0.3), BAUCH, null);
  for (const d of [-1, 1]) {
    const x = d * 0.38, y = -0.12; shape(c, ell(d * 0.76, 0.24, 0.12, 0.09), "#ff8f9f", null);
    if (zu) { c.beginPath(); c.arc(x, y - 0.06, q * 0.8, 0.3, Math.PI - 0.3); strich(c, 0.1, INK); continue; }
    shape(c, ell(x, y, q * 0.94, q * 1.08), "#fff", INK, 0.07); ballPupille(c, x + lx * 0.08, y + ly * 0.08, q * 0.66);
  }
  shape(c, h > 0.4 ? ell(0, 0.37, 0.15, 0.15 * h) : k => { k.arc(0, 0.26, 0.21, 0.1, Math.PI - 0.1); k.closePath(); }, "#c22f58", INK, 0.07);
}
/** Helle Bruchkante, davor die Schale mit großen Tupfen, die mit dem Ball drehen und nur dort wachsen, wo Schale ist */
function schale(c, s, form) {
  shape(c, k => form(k, 0.15), null, INK, KONTUR * 1.5); fuellen(c, INNEN, 0);
  inside(c, k => form(k, 0), () => {
    c.fillStyle = LILA; c.fillRect(-1.2, -1.2, 2.4, 2.4);
    shape(c, k => k.arc(-0.08, -0.1, 1.02, 0.1, Math.PI * 0.8), null, SCHATTEN, 0.16);
    for (let i = 0; i < 4; i++) {
      const w = (i + 0.35) / 4 * TAU + s.a, y = Math.sin(w), gr = Math.min(1, (Math.abs(y) - 0.45) * 4);
      if (gr > 0) bei(c, Math.cos(w) * 0.86, y * 0.86, w, gr, () => shape(c, ell(0, 0, 0.15, 0.2), i % 2 ? "#ffd23f" : "#ff6fcb", null));
    }
  });
}

export default {
  umfang: [-1.33, -1.76, 1.33, 1.16],
  shade: false, wobble: true,
  path(c, r, s) { bei(c, 0, 0, 0, r, () => { koerper(c, s); hoerner(c); amHut(c, s, () => { kamm(c); hut(c, 0.15); }); }); },
  draw(c, r, s) {
    bei(c, 0, 0, 0, r, () => {
      c.lineCap = c.lineJoin = "round";
      shape(c, k => koerper(k, s), DUNKEL, null); gesicht(c, s);
      shape(c, hoerner, "#ffd76a", INK, KONTUR);
      schale(c, s, napf);
      c.beginPath(); c.arc(0, 0, 1, -0.25, Math.PI + 0.25); strich(c, KONTUR, INK);
      amHut(c, s, () => {
        shape(c, kamm, "#ff9440", INK, 0.07); schale(c, s, hut);
        shape(c, ell(-0.46, -0.84, 0.16, 0.07, -0.65), "#fff", null); shape(c, kuppel, null, INK, KONTUR);
      });
    });
  },
  over(c, r, s) { // Schalensplitter
    trefferFlug(s, (u, weg, gr) => {
      for (let i = 0; i < 4; i++) {
        const d = i % 2 ? 1 : -1, w = 0.42 + (i >> 1) * 0.42, l = r * (0.95 + 0.6 * weg);
        bei(c, d * Math.cos(w) * l, Math.sin(w) * l + r * 0.4 * u * u, i + d * u * 6, r * 0.18 * gr, () => {
          shape(c, splitter, null, "#fff", 0.95); strich(c, 0.4, INK); fuellen(c, i > 1 ? "#b98aff" : INNEN, 0);
        });
      }
    });
  },
  trail(c, pts, r, t) { // je Farbe ein Band mit züngelnden Flammen
    for (const [farbe, dick, lang, schritt] of [["#ff4a1f", 1, 1, 1], ["#ff9a1f", 0.7, 0.8, 2], ["#ffe26a", 0.42, 0.55, 2]]) {
      ballBand(c, pts, (u, p) => r * 0.7 * dick * p.k * Math.max(0, 1 - u / lang) ** 0.8, () => farbe);
      c.beginPath();
      ballPunkte(pts, schritt, (p, u, i) => {
        const v = u / lang, a = pts[i - 1], b = pts[i + 1] ?? p; if (v >= 1 || !a) return;
        const y = p.y + Math.sin(p.id * 1.9 + t * 9) * 0.32 * r * dick * (0.3 + v * 0.7), w = Math.atan2(b.y - a.y, b.x - a.x) + Math.sin(p.id * 2.3) * 0.35;
        bei(c, p.x, y, w, r * 0.76 * dick * p.k * (1 - v) ** 0.65, () => tropfen(c));
      });
      fuellen(c, farbe, 0);
    }
  },
};
