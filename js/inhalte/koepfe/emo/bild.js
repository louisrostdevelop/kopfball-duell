// Emo: schwarze Stachelhaare, langer Seitenpony mit pinker Strähne über einem Auge, Kajal, Lippenpiercing. Der Pony spielt mit:
// er zittert vor Angst, weht im Kampf, wird beim Aufatmen hochgepustet und fliegt erst hoch, wenn etwas Großes passiert.
import { augenpaar, brauen, drin, ell, flaeche, G, glanz, INK, kern, KOPFRUND, linie, oval, regenwolke, shape, stuecke, svgPfad, teil, zunge } from "../../zeichnen.js";

const HAAR = "#262334", SCHATTEN = "#1b1924", GLANZ = "#5b5678", E = { x: 0.3, y: 0.03, rx: 0.28, ry: 0.32, lid: "#a77f9f" }, BRAUE = { x: 0.32, y: -0.42, l: 0.25, h: 0.085, col: HAAR };
const FRISUR = "M-.84 .36 L-1.16 .56 L-1.05 .18 L-1.42 .16 L-1.12 -.14 L-1.56 -.36 L-1.1 -.5 L-1.46 -.92 L-.98 -.86 L-1 -1.32 L-.56 -1.12 L-.36 -1.46 L-.06 -1.18 Q.6 -1.28 .86 -.88 Q.98 -.7 .97 -.3 Q.4 -.8 -.2 -.62 Q-.7 -.5 -.84 .36 Z";
// Pony in zwei Lagen, dazwischen wird gemischt: Startpunkt, dann Kurven (je zwei Punkte)
const FAELLT = [-0.5, -1.06, 0.3, -1.36, 0.8, -0.96, 1.2, -0.5, 1.12, 0.3, 1.08, 0.7, 0.84, 0.98, 0.9, 0.6, 0.76, 0.4, 0.68, 0.48, 0.6, 0.56, 0.6, 0.1, 0.3, -0.16, -0.05, -0.46, -0.6, -0.56];
const FLIEGT = [-0.5, -1.06, -0.1, -1.38, 0.4, -1.32, 0.8, -1.3, 1.06, -1.42, 1.3, -1.54, 1.44, -1.7, 1.46, -1.3, 1.16, -1.06, 1.3, -1, 1.4, -0.9, 1.06, -0.68, 0.6, -0.7, 0, -0.72, -0.6, -0.56];
const ROSA = [[0.1, -1.2, 0.86, -0.76, 0.92, 0.84], [-0.15, -1.5, 0.5, -0.98, 1.4, -1.6]], HELL = [[-0.3, -1, 0.4, -1.06, 0.66, -0.4], [-0.3, -1, 0.2, -1.2, 0.8, -1.12]];
function kurve(von, nach, k, zu) {
  const z = von.map((v, i) => v + (nach[i] - v) * k), p = new Path2D(); p.moveTo(z[0], z[1]);
  for (let i = 2; i < z.length; i += 4) p.quadraticCurveTo(z[i], z[i + 1], z[i + 2], z[i + 3]);
  if (zu) p.closePath(); return p;
}
/** Wie weit der Pony oben ist: 0 verdeckt das Auge, 1 weht frei nach oben, unter 0 hängt er */
function schwung(K) {
  const { M } = K, wind = K.ruhig ? 0 : Math.sin(K.t * 2.3) * 0.02 + Math.sin(K.t * 9) * 0.07 * M.atem + Math.sin(K.t * 4) * 0.1 * M.wirbel + Math.sin(K.t * 17) * 0.02 * M.tropfen + (0.13 + Math.sin(K.t * 7) * 0.05) * M.z * (1 - M.bogen);
  return Math.min(1, M.hoch * 0.7 + M.bogen * 0.3 + M.atem * 0.42) + wind - (M.s < 0 ? 0.1 * M.traene : 0);
}

export default {
  kopf: {
    form: KOPFRUND, wangen: "#f2b9c0",
    mienen: { ruhe: { oben: 0.24, s: -0.3, w: 0.62, bt: -0.35, schief: 0.2 }, gespannt: { oben: 0.08, s: 0.45 }, jubel: { w: 1.4, bh: -0.15 }, pfosten: { bh: 0 }, schreck: { bh: 0.1 }, kampf: { w: 1.3 } },
    augen: E, mund: { y: 0.59, b: 0.27, h: 0.38, x: -0.04 },
    umriss: () => [svgPfad(FRISUR)],
    bewegt: K => ({ rand: [kurve(FAELLT, FLIEGT, schwung(K), true)], malen() {} }),
    vorn(K) {
      teil(K, svgPfad(FRISUR), HAAR, 1, 0.1, 0.34);
      if (!K.klein) for (const d of ["M-1.28 -.32 L-1 -.32", "M-1.22 -.78 L-.94 -.64", "M-.86 -1.14 L-.7 -.9", "M-.38 -1.28 L-.34 -1.08", "M-1.2 .1 L-1 .02"]) linie(K.c, svgPfad(d), 0.05, GLANZ);
    },
    gesicht: {
      augen(K) {
        const { c, M } = K, x = K.gx - E.x;
        if (M.bogen < 0.5 && M.kneif < 0.5) for (const s of [-1, 1]) flaeche(c, oval(K.gx + s * E.x, E.y + 0.03 - M.hoch * 0.07, E.rx + 0.085, E.ry + 0.08), "#43294a");
        if (M.traene > 0.1 && !K.klein) { // Kajal verläuft
          c.save(); c.globalAlpha *= Math.min(1, M.traene); c.translate(x, 0.36); linie(c, svgPfad("M-.12 0 Q-.17 .14 -.12 .28 M.06 .02 Q.11 .1 .06 .2"), 0.05, "#43294a"); c.restore();
        }
        augenpaar(K, E, K.C);
      },
      brauen(K) { // der Pony liegt über allem
        const { c, w } = K, k = schwung(K), p = kurve(FAELLT, FLIEGT, k, true);
        brauen(K, BRAUE);
        drin(c, p, () => {
          flaeche(c, p, K.klein ? HAAR : SCHATTEN); if (!K.klein) { c.save(); c.translate(K.li * 0.08, -0.06); flaeche(c, p, HAAR); c.restore(); }
          linie(c, kurve(...ROSA, k), K.klein ? 0.24 : 0.19, K.C.acc); if (!K.klein) linie(c, kurve(...HELL, k), 0.05, GLANZ);
        });
        linie(c, p, w * (K.klein ? 0.62 : 1));
      },
    },
    ueber(K) { // Ring am Mundwinkel, geht mit dem Mund mit
      const { c, M, w } = K, x = K.gx + 0.06 + 0.12 * M.w, y = 0.66 - M.hoch * 0.1 + M.o * 0.1 - M.s * 0.03, p = oval(x, y, 0.065);
      linie(c, p, 0.045 + w * 0.9); linie(c, p, 0.05, "#e4eaf5"); if (!K.klein) glanz(c, x + K.li * 0.045, y - 0.045, 0.022, 0.022, 0, 1);
    },
  },
  // Sad-Ball: Tränenspur, Tropfen fallen und platschen
  spur(c, o) {
    if (zunge(c, o.B, o.r * 1.35, 0.7, 0, 3, o.t)) { c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#5f7fe8"; c.fill(); } if (zunge(c, o.B, o.r, 0.5, 0, 2, o.t)) { c.fillStyle = "#a9c4ff"; c.fill(); }
    stuecke(c, o.B, 3, (p, k, z) => { const y = p.y + 20 + k * k * 260 + z * 20, x = p.x + (z - 0.5) * 34; if (y < G - 6) shape(c, q => { q.moveTo(x, y - 22); q.quadraticCurveTo(x + 18, y + 6, x, y + 10); q.quadraticCurveTo(x - 18, y + 6, x, y - 22); q.closePath(); }, "#7fd0ff", INK, 3.5); else shape(c, ell(x, G, 16, 4), "#7fd0ff", INK, 3); });
    kern(c, o, "#dbe6ff");
  },
  // Regenwolke zieht über dem Ball mit
  dazu(c, b, t) { regenwolke(c, b.x, b.y - b.r - 26, 20, t); },
};
