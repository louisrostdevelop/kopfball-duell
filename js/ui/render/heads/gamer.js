// Gamer: die ganze Nacht wach. Headset mit Leuchtring und Mikro, Augenringe, Strubbelhaare. Das Headset spielt mit: der Ring
// leuchtet nach der Laune, die Augen werden beim Tor zu Pixeln und benommen zum Ladekreis („Lag“).
import { augen, drin, flaeche, glanz, linie, oval, pf, teil } from "../gesicht.js";
import { INK, TAU } from "../paint.js";

const HAAR = "#6b4226", HELL = "#a06a3d", PLASTIK = "#343a58", E = { x: 0.3, y: 0.03, rx: 0.28, ry: 0.32 };
const FRISUR = "M-.95 -.08 Q-1.12 -.6 -.86 -.88 Q-.62 -1.2 -.24 -1.14 Q-.2 -1.34 .04 -1.42 Q-.02 -1.24 .1 -1.14 Q.24 -1.3 .44 -1.28 Q.36 -1.16 .42 -1.08 Q.86 -1 .96 -.62 Q1.02 -.34 .95 -.1 Q.88 -.42 .7 -.56 Q.7 -.44 .62 -.38 Q.5 -.6 .3 -.64 Q.34 -.5 .26 -.42 Q.1 -.64 -.12 -.66 Q-.12 -.52 -.24 -.44 Q-.3 -.6 -.42 -.64 Q-.8 -.46 -.95 -.08 Z";
const BUEGEL = "M-1 -.16 A1.02 1.02 0 0 1 1 -.16", muschel = s => pf(s < 0 ? "M-1.14 -.26 Q-1.14 -.36 -1.02 -.36 L-.94 -.36 Q-.8 -.36 -.8 -.2 L-.8 .28 Q-.8 .42 -.94 .42 L-1.02 .42 Q-1.14 .42 -1.14 .32 Q-1.22 .02 -1.14 -.26 Z" : "M1.14 -.26 Q1.14 -.36 1.02 -.36 L.96 -.36 Q.84 -.36 .84 -.2 L.84 .28 Q.84 .42 .96 .42 L1.02 .42 Q1.14 .42 1.14 .32 Q1.22 .02 1.14 -.26 Z");
/** Farbe des Leuchtrings: ruhig wandernd, bei großen Gefühlen fest */
function licht(K) {
  const { M } = K;
  if (M.bogen > 0.5) return "#5dff9b"; if (M.kneif > 0.5 || M.bt > 0.7) return "#ff4a5e"; if (M.traene > 0.5 || M.wirbel > 0.5) return "#7d86a8"; if (M.striche > 0.5 || M.blass > 0.5) return "#ffe14d";
  return K.uhr && !K.ruhig ? `hsl(${245 + Math.sin(K.t * 0.8) * 75},95%,66%)` : K.C.acc;
}
/** Bild aus Pixeln: Zeilen mit # um (x, y) */
function pixel(c, zeilen, x, y, g) { c.fillStyle = INK; zeilen.forEach((z, j) => [...z].forEach((q, i) => { if (q === "#") c.fillRect(x + (i - z.length / 2) * g, y + (j - zeilen.length / 2) * g, g * 1.04, g * 1.04); })); }

export default {
  form: "M0 -.957 A.957 .957 0 1 1 0 .957 A.957 .957 0 1 1 0 -.957 Z", wangen: false,
  mienen: { ruhe: { oben: 0.42, s: 0.12, w: 0.8, bt: -0.12, bh: 0.1 }, gespannt: { pup: 1.25, o: 0.24 }, kampf: { o: 0.95, z: 0, w: 1.15, s: -0.3, pup: 0.6, oben: 0.08 }, jubel: { w: 1.35 } },
  augen: E, braue: { x: 0.32, y: -0.39, l: 0.26, h: 0.1, col: HAAR, kante: "#ffe3c4" }, mund: { y: 0.53, b: 0.27, h: 0.42, x: -0.04 },
  umriss: () => [pf(FRISUR), [pf(BUEGEL), 0.15], muschel(-1), muschel(1)],
  vorn(K) {
    const { c, w } = K;
    if (!K.klein && K.M.bogen < 0.5 && K.M.kneif < 0.5) for (const s of [-1, 1]) { const x = K.gx + s * E.x; flaeche(c, oval(x, E.y + 0.16, 0.27, 0.28), "#c49ab0"); }
    teil(K, pf(FRISUR), HAAR, 1, 0.12, 0.3);
    if (!K.klein) for (const d of ["M-.02 -1.28 Q0 -1.18 .06 -1.12", "M-.62 -.58 Q-.3 -.86 .1 -.84", "M.5 -.76 Q.68 -.7 .78 -.58"]) linie(c, pf(d), 0.06, HELL);
    const b = pf(BUEGEL); linie(c, b, 0.15 + w); linie(c, b, 0.15, PLASTIK); if (!K.klein) linie(c, pf(K.li < 0 ? "M-.78 -.72 A1.06 1.06 0 0 1 -.2 -1.04" : "M.78 -.72 A1.06 1.06 0 0 0 .2 -1.04"), 0.045, "#8993c4");
    const L = licht(K);
    for (const s of [-1, 1]) { teil(K, muschel(s), PLASTIK, 1, 0.07); const p = oval(s * 0.99, 0.03, 0.075, 0.23); linie(c, p, 0.075, L); if (!K.klein) glanz(c, s * 0.99 + K.li * 0.09, -0.24, 0.035, 0.05, 0, 0.55); }
  },
  gesicht: {
    augen(K) {
      const { c, M } = K;
      if (M.bogen > 0.52) { for (const s of [-1, 1]) pixel(c, ["..##..", ".####.", "##..##", "#....#"], K.gx + s * E.x, E.y - 0.05, 0.095); return; }
      if (M.wirbel > 0.5) { // Verbindung weg: Ladekreis
        for (const s of [-1, 1]) {
          const x = K.gx + s * E.x, p = oval(x, E.y, E.rx, E.ry), an = K.ruhig ? 0 : Math.floor(K.t * 10); flaeche(c, p, "#e9efff");
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, f = ((i - an) % 8 + 8) % 8 / 7; c.globalAlpha = 0.18 + 0.82 * f; flaeche(c, oval(x + Math.cos(a) * 0.15, E.y + Math.sin(a) * 0.17, 0.045), INK); }
          c.globalAlpha = 1; linie(c, p, K.w * 0.85);
        }
        return;
      }
      augen(K, E, K.C);
    },
  },
  nase({ c, w, gx }) { c.save(); c.translate(gx, 0); linie(c, pf("M.02 .33 Q.13 .38 .02 .42"), w * 0.75); c.restore(); },
  ueber(K) { // Mikro: klappt weg, wenn der Mund aufgeht
    const { c, M, w } = K, auf = Math.min(1, M.o * M.w), x = 0.62 + auf * 0.1, y = 0.68 + auf * 0.06, p = new Path2D(); p.moveTo(0.98, 0.36); p.quadraticCurveTo(0.98, y + 0.06, x, y);
    linie(c, p, w * 1.9); linie(c, p, w * 0.85, "#8993c4");
    const m = oval(x - 0.03, y, 0.12, 0.09, -0.2); teil(K, m, PLASTIK, 0.9, 0.04); if (!K.klein) drin(c, m, () => linie(c, pf(`M${x - 0.08} ${y - 0.12} L${x - 0.08} ${y + 0.12} M${x + 0.02} ${y - 0.12} L${x + 0.02} ${y + 0.12}`), w * 0.3, "#8993c4"));
  },
};
