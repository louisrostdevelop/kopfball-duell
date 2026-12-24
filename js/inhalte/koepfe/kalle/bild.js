// Kalle: frecher Straßenkicker. Wilde Stachelhaare, rotes Stirnband mit wehenden Enden, schiefes Grinsen.
import { drin, flaeche, flamme, G, glanz, INK, kern, KOPFRUND, kopfLinie, oval, shade, shape, star, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const HAAR = "#46291c", STRAEHNE = "#93593a";
const FRISUR = "M.95 -.24 L1.24 -.56 Q1.04 -.58 .92 -.7 L1.08 -1.08 Q.78 -1.04 .58 -.96 L.46 -1.46 Q.2 -1.28 .08 -1.04 L-.28 -1.5 Q-.42 -1.24 -.38 -1 L-.96 -1.26 Q-.9 -.96 -.78 -.78 L-1.38 -.72 Q-1.14 -.52 -.97 -.4 L-1.3 -.02 Q-1.04 0 -.93 .12 L-.84 -.3 Q0 -1.2 .95 -.24 Z";
const BAND = "M-.97 -.42 Q0 -1.18 .98 -.42 L.92 -.66 Q0 -1.4 -.93 -.64 Z";
const BAND_KLEIN = "M-.95 -.34 Q0 -1.02 .96 -.34 L.95 -.72 Q0 -1.5 -.95 -.72 Z";
// Bandenden: wehen hinter dem Knoten
const enden = K => {
  const h = n => (K.ruhig ? 0 : Math.sin(K.t * 7 + n * 1.4) * 0.07), a = h(0), b = h(1);
  return [new Path2D(`M-.9 -.6 Q-1.24 ${-0.5 - a} -1.6 ${-0.72 + a} L-1.56 ${-0.44 + a} Q-1.2 ${-0.28 - a} -.88 -.44 Z`), new Path2D(`M-.9 -.56 Q-1.18 ${-0.28 - b} -1.46 ${-0.26 + b} L-1.32 ${-0.04 + b} Q-1.04 ${-0.12 - b} -.84 -.4 Z`)];
};

const FEUER = [["#ff4a1c", 2, 0.62], ["#ff9a26", 1.6, 0.5], ["#ffe14d", 1.22, 0.36]];
const funken = (c, B, cols, m = 4) => stuecke(c, B, m, (p, k, z) => shape(c, star(p.x + p.nx * (z - 0.5) * 70, p.y + p.ny * (z - 0.5) * 70 - k * 46, 8, 17 + z * 7, 4, z * 3), cols[(p.id / m) % cols.length | 0], INK, 3));
const boden = (c, x, col, w = 170) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, G + 2, w, 13, 0, 0, TAU); c.fill(); };

export default {
  kopf: {
    form: KOPFRUND, wangen: "#f59a8c",
    mienen: { ruhe: { oben: 0.07, s: 0.6, schief: 0.6, ba: 0.75, bt: 0.2, w: 0.8 }, jubel: { schief: 0.25 }, gespannt: { schief: 0.35 } },
    augen: { x: 0.3, y: 0.02, rx: 0.285, ry: 0.34 }, braue: { x: 0.33, y: -0.44, l: 0.27, h: 0.12, col: HAAR }, mund: { y: 0.58, b: 0.29, h: 0.42 },
    umriss: () => [svgPfad(FRISUR)],
    bewegt(K) {
      const rand = enden(K);
      return { rand, malen() {
        for (const n of [1, 0]) teil(K, rand[n], shade(K.C.acc, n ? -0.2 : 0), 0.85, 0.05);
        const k = oval(-0.92, -0.52, 0.12); teil(K, k, K.C.acc, 0.85, 0.05);
        if (!K.klein) glanz(K.c, K.li * 0.03 - 0.92, -0.56, 0.035, 0.03);
      } };
    },
    vorn(K) {
      const { c } = K, H = svgPfad(FRISUR), B = svgPfad(K.klein ? BAND_KLEIN : BAND);
      teil(K, H, HAAR, 1, 0.13, 0.34);
      if (!K.klein) for (const d of ["M-.17 -1.22 L-.12 -1.04", "M.44 -1.28 L.38 -1.06", "M-.76 -1.08 L-.62 -.94", "M-1.12 -.62 L-.98 -.6"]) kopfLinie(c, svgPfad(d), 0.07, STRAEHNE);
      teil(K, B, K.C.acc, 1, 0.05);
      if (!K.klein) drin(c, B, () => kopfLinie(c, svgPfad("M-.8 -.72 Q-.4 -1 .1 -1.03"), 0.05, "#ffb3a8"));
      if (K.klein) return;
      // zwei Strähnen fallen über das Band
      const S = svgPfad("M.02 -1.06 Q.02 -.82 .2 -.68 Q.18 -.82 .24 -.9 Q.32 -.76 .5 -.7 Q.42 -.84 .42 -1 Z"); teil(K, S, HAAR, 0.85, 0.06, 0.3, 0);
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M.02 .31 Q.15 .36 .02 .41"), w * 0.8); c.restore(); },
    ueber(K) { if (!K.klein) flaeche(K.c, oval(K.gx - 0.62, 0.5, 0.025), "#c98a62"); },
  },
  // Feuerball: Flammen, Glut am Boden und Funken
  spur(c, o) { boden(c, o.x - o.dir * 80, "rgba(255,170,60,.32)", 210); flamme(c, o.B, o.r, FEUER, o.t); kern(c, o); funken(c, o.B, ["#ff9a26", "#ffe14d"]); },
};
