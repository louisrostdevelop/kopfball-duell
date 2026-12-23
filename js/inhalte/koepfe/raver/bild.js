// Raver: Space Buns in Neon, Leuchtband, Glitzersterne, Lidschatten in Mint. Alles tanzt: die Dutts wippen im Takt und lassen nach einem
// Gegentor den Kopf hängen, das Band ist eine Pegelanzeige und schlägt mit der Laune aus.
import { augenpaar, box, flaeche, glanz, INK, kern, KOPFRUND, linie, oval, shape, spurBand, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const DUNKEL = "#b01f92", SCHATTEN = "#b83a9f", HELL = "#ffb0ee", NACHT = "#1b2147", E = { x: 0.3, y: 0.07, rx: 0.28, ry: 0.33 };
const HAAR = "M-.96 .02 Q-1.1 -1.12 0 -1.13 Q1.1 -1.12 .96 .02 Q.76 -.5 0 -.5 Q-.76 -.5 -.96 .02 Z", BAND = "M-1.01 -.22 Q-.66 -.83 0 -.83 Q.66 -.83 1.01 -.22 L.93 0 Q.58 -.57 0 -.57 Q-.58 -.57 -.93 -.02 Z";
const LOCKEN = ["M-.9 -.14 Q-1.3 .1 -1.2 .52 Q-1.16 .72 -1.3 .86 Q-.94 .84 -.9 .5 Q-.88 .3 -.8 .12 Z", "M.9 -.14 Q1.3 .1 1.2 .52 Q1.16 .72 1.3 .86 Q.94 .84 .9 .5 Q.92 .3 .84 .12 Z"];
const STERN = "M0 -.13 L.035 -.045 L.125 -.04 L.055 .02 L.08 .11 L0 .06 L-.08 .11 L-.055 .02 L-.125 -.04 L-.035 -.045 Z", SPIRALE = "M.02 .02 Q.12 -.06 .02 -.12 Q-.16 -.14 -.15 .04 Q-.1 .22 .1 .18 Q.28 .08 .24 -.12 Q.18 -.24 .06 -.27";
/** Lage der Dutts: x, y, Breite, Höhe, Drehung */
function dutts(K) {
  const { M } = K, truebe = Math.max(0, -M.s) * (1 - Math.min(1, M.hoch)) * (1 - M.v), schreck = Math.max(0, M.hoch - M.bogen);
  return [-1, 1].map(s => {
    const takt = K.ruhig ? 0 : Math.sin(K.t * 5.6 + s * 0.8) * 0.018 + Math.sin(K.t * 9 + s * Math.PI / 2) * 0.09 * M.bogen + Math.sin(K.t * 19 + s) * 0.02 * M.tropfen;
    return { s, x: s * (0.6 + truebe * 0.22), y: -1.15 + truebe * 0.26 - schreck * 0.13 - takt, a: 0.35 + truebe * 0.03 - schreck * 0.04, b: 0.35 - truebe * 0.07 + schreck * 0.05 + takt * 0.5, dreh: (K.ruhig ? 0 : K.t * 2.5) * M.wirbel };
  });
}
/** Ausschlag des Pegels k (−7..7), 0..1 */
function pegel(K, k) {
  const { M } = K, laut = Math.min(1, Math.max(0.12, 0.6 + 0.55 * M.bogen + 0.4 * M.z + 0.3 * M.striche + 0.15 * M.o - 0.4 * Math.max(0, -M.s) - 0.4 * M.wirbel)), t = K.ruhig ? 0.4 : K.t;
  return laut * Math.pow(0.5 + 0.5 * Math.sin(k * 1.9 + t * 6) * Math.cos(k * 0.7 - t * 3), 1.6);
}

export default {
  kopf: {
    form: KOPFRUND, wangen: "#ff9ad6",
    mienen: { ruhe: { oben: 0.1, s: 0.8, bh: 0.2, w: 1.05 }, jubel: { zunge: 1, w: 1.4 }, kampf: { s: 0.6 }, traurig: { s: -0.9, traene: 0 } },
    augen: E, braue: { x: 0.32, y: -0.34, l: 0.22, h: 0.085, col: DUNKEL }, mund: { y: 0.57, b: 0.28, h: 0.4 },
    umriss: () => [svgPfad(HAAR), svgPfad(BAND), ...LOCKEN.map(svgPfad)],
    bewegt(K) {
      const { c, w } = K, D = dutts(K), rand = D.map(d => oval(d.x, d.y, d.a, d.b));
      return { rand, malen() {
        D.forEach((d, n) => {
          flaeche(c, rand[n], K.klein ? K.C.hair : SCHATTEN); if (!K.klein) flaeche(c, oval(d.x + K.li * 0.04, d.y - 0.03, d.a * 0.88, d.b * 0.9), K.C.hair);
          linie(c, rand[n], w * (K.klein ? 0.62 : 1));
          if (!K.klein) { c.save(); c.translate(d.x, d.y); c.scale(d.s * d.a / 0.35, d.b / 0.35); c.rotate(-d.dreh); linie(c, svgPfad(SPIRALE), 0.06, DUNKEL); c.restore(); glanz(c, d.x + K.li * 0.17, d.y - 0.18, 0.07, 0.04, K.li * 0.7, 0.75); }
          const g = oval(d.s * 0.56, -0.93, 0.22, 0.1, d.s * 0.45); flaeche(c, g, K.C.acc); linie(c, g, w * (K.klein ? 0.5 : 0.8));
        });
        if (K.klein) return;
        const p = new Path2D(), q = new Path2D();
        for (let k = -7; k <= 7; k++) { const x = k * 0.125, y = -0.695 + x * x * 0.42 + Math.pow(Math.abs(x), 5) * 0.12, h = 0.006 + pegel(K, k) * 0.075; p.moveTo(x, y + h); p.lineTo(x, y - h); if (h > 0.05) { q.moveTo(x, y - h); q.lineTo(x, y - h + 0.012); } }
        linie(c, p, 0.068, K.C.acc); linie(c, q, 0.068, "#ffe14d");
      } };
    },
    hinten(K) { for (const s of [0, 1]) { teil(K, svgPfad(LOCKEN[s]), K.C.hair, 1, 0.08, 0.3); if (!K.klein) linie(K.c, svgPfad(s ? "M1.03 .16 Q1.1 .36 1.06 .6" : "M-1.03 .16 Q-1.1 .36 -1.06 .6"), 0.05, DUNKEL); } },
    vorn(K) {
      teil(K, svgPfad(HAAR), K.C.hair, 1, 0.1, 0.3); if (!K.klein) linie(K.c, svgPfad("M-.3 -1 Q-.1 -1.04 .1 -1.03"), 0.05, HELL);
      teil(K, svgPfad(BAND), K.klein ? K.C.acc : NACHT, 1, 0.02);
      for (const s of [-1, 1]) { K.c.save(); K.c.translate(0.13 + s * 0.6, 0.45); const p = svgPfad(STERN); linie(K.c, p, K.w * 1.1); flaeche(K.c, p, "#fff"); K.c.restore(); }
    },
    gesicht: { augen(K) { augenpaar(K, { ...E, lid: K.C.acc }, K.C); } },
    nase({ c, w }) { linie(c, svgPfad("M.17 .37 Q.27 .41 .18 .46"), w * 0.75); },
  },
  // Bass-Drop: Pegelbalken schlagen entlang der Bahn aus
  spur(c, o) {
    spurBand(c, o.B, 6, "rgba(94,255,200,.6)", 0, 0.9);
    stuecke(c, o.B, 2, (p, k) => { const h = (16 + 30 * Math.abs(Math.sin(p.id * 1.7 + o.t * 9))) * (1 - k * 0.5); shape(c, box(p.x - 5, p.y - h, 10, h * 2, 4), p.id % 4 ? "#5effc8" : "#ff4fd8", INK, 4); });
    if (o.b.fxP === 1 && o.an) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 12 + 34 * Math.abs(Math.sin(o.t * 11 + i * 1.3)); shape(c, box(o.x + s * (o.r + 16 + i * 17) - 6, o.y - h, 12, h * 2, 4), i % 2 ? "#5effc8" : "#ff4fd8", INK, 4); }
    kern(c, o, "#e3fff5");
  },
  // Nach dem Drop laufen Schallringe vom Ball weg
  dazu(c, b, t) {
    if (b.fxP !== 1) return;
    c.strokeStyle = "#5effc8"; c.lineWidth = 3;
    for (let k = 0; k < 3; k++) { const ph = (t * 2.2 + k / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(b.x, b.y, b.r * (1.3 + ph * 2.6), 0, TAU); c.stroke(); }
  },
};
