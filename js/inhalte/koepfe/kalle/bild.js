// Kalle: frecher Straßenkicker. Haare wie eine Flamme, rotes Stirnband mit wehenden Enden, schiefes Grinsen.
// Die Haare spielen mit: beim Super züngeln sie hoch und glühen an den Spitzen, bei Kummer fallen sie in sich zusammen.
import { drin, flaeche, flamme, G, glanz, INK, kern, KOPFRUND, kopfLinie, oval, shade, shape, star, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const HAAR = "#46291c", STRAEHNE = "#a5633c", GLUT = "#ff7a1f", FUNKE = "#ffd34a";
// Büschel von hinten nach vorn: Fuß x, y, Richtung (0 = nach oben, + nach vorn), Länge. Zwischen zwei Füßen steht eine Flamme.
const FUSS = [[-0.95, -0.38], [-0.92, -0.76], [-0.55, -1.02], [0, -1.13], [0.56, -1.05], [0.9, -0.74], [0.94, -0.4]];
const FLAMME = [[-1.3, 0.5], [-0.9, 0.62], [-0.44, 0.7], [0.04, 0.76], [0.5, 0.6], [1.12, 0.42]];
const BAND = "M-.97 -.42 Q0 -1.18 .98 -.42 L.92 -.66 Q0 -1.4 -.93 -.64 Z", BAND_KLEIN = "M-.95 -.34 Q0 -1.02 .96 -.34 L.95 -.72 Q0 -1.5 -.95 -.72 Z";
const ZUNGE = "M-.4 -.3 L.4 -.3 L.4 .7 L.2 1 L.08 .7 L-.06 1.15 L-.2 .7 L-.4 .9 Z";   // Glut in einer Haarspitze, nach unten ausgefranst
// Strähne vor dem Band: wächst aus dem Haar heraus, deshalb oben ohne Kontur
const STRAEHNE_VORN = "M-.42 -.16 Q-.24 -.08 -.23 .06 Q-.22 .26 -.05 .4 Q-.07 .25 0 .15 Q.1 .3 .29 .35 Q.18 .2 .2 .04 Q.22 -.08 .38 -.16";
const zu = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

/** Mehrere Umrisse als ein Pfad: ein Zug statt vieler */
const zusammen = (...p) => { const q = new Path2D(); for (const x of p) q.addPath(x); return q; };
/** Haltung der Haare aus der Miene (im stehenden Symbol kürzer, damit sie in Menükreis und Anzeige passen): lang (Länge), auf (zieht alle Flammen nach oben), rueck (weht nach hinten), wild (Zucken) */
function haltung(K) {
  const { M } = K;
  const gespannt = zu(M.pup, 1, 1.14), kampf = zu(M.z, 0.2, 0.9) * (1 - M.kneif), schreck = Math.max(M.striche, zu(-M.s * M.o, 0.5, 1));
  return { kampf, lang: (K.uhr ? 1 : K.klein ? 0.56 : 0.68) + 0.14 * M.bogen + 0.26 * kampf + 0.24 * schreck + 0.08 * gespannt - 0.42 * M.traene - 0.12 * M.tropfen - 0.16 * M.atem, auf: 0.35 * kampf + 0.55 * schreck - 0.5 * M.traene, rueck: 0.5 * M.kneif + 0.16 * M.tropfen + 0.12 * M.atem - 0.12 * M.bogen - 0.24 * gespannt, wild: 0.05 + 0.05 * M.bogen + 0.07 * kampf + 0.05 * M.wirbel };
}
const spitzen = (K, h) => FLAMME.map(([a, l], i) => {
  const [x0, y0] = FUSS[i], [x1, y1] = FUSS[i + 1], w = a * (1 - h.auf) - h.rueck + 0.35 * K.M.wirbel * (i % 2 ? 1 : -1) + (K.ruhig ? 0 : Math.sin(K.t * 6 + i * 1.9) * h.wild), n = l * h.lang;
  return { x: (x0 + x1) / 2 + Math.sin(w) * n, y: (y0 + y1) / 2 - Math.cos(w) * n, w, n, x0, y0, x1, y1 };
});
/** Eine Flamme biegt sich nach vorn: hintere Kante bauchig, vordere hohl */
function frisur(S) {
  const p = new Path2D(); p.moveTo(...FUSS[0]);
  for (const { x, y, w, n, x1, y1, x0, y0 } of S) {
    const c = Math.cos(w), s = Math.sin(w);
    p.quadraticCurveTo(x0 + s * n * 0.62 - c * 0.12, y0 - c * n * 0.62 - s * 0.12, x + c * 0.1, y + s * 0.1);
    p.quadraticCurveTo(x1 + s * n * 0.42 - c * 0.2, y1 - c * n * 0.42 - s * 0.2, x1, y1);
  }
  p.quadraticCurveTo(0, -1.3, ...FUSS[0]); p.closePath(); return p;
}
// Bandenden: wehen hinter dem Knoten, bei Tempo straff nach hinten, bei Kummer hängen sie
function enden(K, h) {
  const hoch = 0.22 * h.kampf + 0.2 * K.M.kneif - 0.5 * K.M.traene, g = n => (K.ruhig ? 0 : Math.sin(K.t * 7 + n * 1.4) * (0.07 + 0.05 * K.M.bogen)), a = g(0), b = g(1), kurz = K.uhr ? 0 : K.klein ? 0.36 : 0.12;
  return [new Path2D(`M-.9 -.6 Q-1.24 ${-0.5 - a} ${kurz - 1.58 + 0.2 * K.M.traene} ${-0.72 + a - hoch} L${kurz - 1.56 + 0.2 * K.M.traene} ${-0.44 + a - hoch} Q-1.2 ${-0.28 - a} -.88 -.44 Z`), new Path2D(`M-.9 -.56 Q-1.18 ${-0.28 - b} ${kurz - 1.46 + 0.26 * K.M.traene} ${-0.26 + b - hoch * 0.8} L${kurz - 1.32 + 0.2 * K.M.traene} ${-0.04 + b - hoch * 0.8} Q-1.04 ${-0.12 - b} -.84 -.4 Z`)];
}

const FEUER = [["#ff4a1c", 2, 0.62], ["#ff9a26", 1.6, 0.5], ["#ffe14d", 1.22, 0.36]];
const funken = (c, B, cols, m = 4) => stuecke(c, B, m, (p, k, z) => shape(c, star(p.x + p.nx * (z - 0.5) * 70, p.y + p.ny * (z - 0.5) * 70 - k * 46, 8, 17 + z * 7, 4, z * 3), cols[(p.id / m) % cols.length | 0], INK, 3));
const boden = (c, x, col, w = 170) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, G + 2, w, 13, 0, 0, TAU); c.fill(); };

export default {
  kopf: {
    orte: { kopf: [0.7, -1.02, -0.6], hoch: [1.5, -1.36, 0.1], striche: [1.86, 1.76] },
    form: KOPFRUND, wangen: "#f59a8c",
    mienen: { ruhe: { oben: 0.07, s: 0.6, schief: 0.6, ba: 0.75, bt: 0.2, w: 0.8 }, jubel: { schief: 0.25 }, gespannt: { schief: 0.35 }, kampf: { schief: 0.35 } },
    augen: { x: 0.3, y: 0.02, rx: 0.285, ry: 0.34 }, braue: { x: 0.33, y: -0.44, l: 0.27, h: 0.12, col: HAAR }, mund: { y: 0.58, b: 0.29, h: 0.42 },
    bewegt(K) {
      const { c } = K, h = haltung(K), S = spitzen(K, h), H = frisur(S), E = enden(K, h);
      return { rand: [zusammen(H, ...E)], malen() {
        teil(K, H, HAAR, 1, 0.13, 0.34, 0);
        if (h.kampf > 0.05) drin(c, H, () => { for (const [f, col] of [[0.66, GLUT], [0.34, FUNKE]]) for (const { x, y, w, n } of S) { c.save(); c.translate(x, y); c.rotate(w); c.scale(1, n * f * h.kampf); flaeche(c, svgPfad(ZUNGE), col); c.restore(); } kopfLinie(c, H, K.w * (K.klein ? 0.62 : 1)); });
        if (!K.klein) {
          const p = new Path2D();
          for (const { x, y, w, n } of S.slice(1, 5)) { const s = Math.sin(w), q = Math.cos(w); p.moveTo(x - s * n * 0.42 - q * 0.05, y + q * n * 0.42 - s * 0.05); p.lineTo(x - s * n * 0.8, y + q * n * 0.86); }
          kopfLinie(c, p, 0.065, STRAEHNE);
        }
        const B = svgPfad(K.klein ? BAND_KLEIN : BAND); teil(K, B, K.C.acc, 1, 0.05, 0.24, 0);
        if (!K.klein) {
          kopfLinie(c, svgPfad("M-.76 -.75 Q-.4 -1 .1 -1.03"), 0.05, "#ffb3a8");
          // zwei Strähnen fallen über das Band
          c.save(); c.translate(0.24, -1.02); c.rotate(K.ruhig ? 0 : Math.sin(K.t * 5) * h.wild * 0.8); c.scale(1, 1 + 0.35 * K.M.traene - 0.25 * Math.max(0, h.auf));
          flaeche(c, svgPfad(STRAEHNE_VORN), HAAR); kopfLinie(c, svgPfad(STRAEHNE_VORN), K.w * 0.85); c.restore();
        }
        for (const n of [1, 0]) teil(K, E[n], shade(K.C.acc, n ? -0.2 : 0), 0.85, 0.05, 0.24, 0);
        const k = oval(-0.92, -0.52, 0.12); flaeche(c, k, K.C.acc); kopfLinie(c, k, K.w * (K.klein ? 0.53 : 0.85));
        if (!K.klein) glanz(c, K.li * 0.03 - 0.92, -0.56, 0.035, 0.03);
      } };
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M.02 .31 Q.15 .36 .02 .41"), w * 0.8); c.restore(); },
  },
  // Feuerball: Flammen, Glut am Boden und Funken
  spur(c, o) { boden(c, o.x - o.dir * 80, "rgba(255,170,60,.32)", 210); flamme(c, o.B, o.r, FEUER, o.t); kern(c, o); funken(c, o.B, ["#ff9a26", "#ffe14d"]); },
};
