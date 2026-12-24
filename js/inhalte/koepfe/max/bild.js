// Max: Astronaut. Glaskuppel mit breitem Kragen, Funkantenne mit Lampe. Im Helm gilt Schwerelosigkeit: Tränen schweben nach
// oben. Der Atem beschlägt das Glas, beim Super glüht die Kuppel wie beim Wiedereintritt, die Lampe zeigt die Laune.
import { drin, flaeche, flamme, gedreht, glanz, INK, kern, KOPFRUND, kopfLinie, oval, poly, shape, stuecke, svgPfad, teil, warnkreis } from "../../zeichnen.js";

const HAAR = "#2a2d3e", HELL = "#5b617f", ANZUG = "#f3f6ff";
const GLAS = "M0 -1.35 A1.27 1.27 0 1 1 0 1.19 A1.27 1.27 0 1 1 0 -1.35 Z", KRAGEN = "M-1.22 .52 Q0 1.22 1.22 .52 Q1.4 .7 1.2 .94 Q.7 1.27 0 1.27 Q-.7 1.27 -1.2 .94 Q-1.4 .7 -1.22 .52 Z";
const RAND = "M0 -1.38 A1.3 1.3 0 1 1 0 1.22 A1.3 1.3 0 1 1 0 -1.38 Z";
// Innenraum der Kuppel über dem Kragen
const INNEN = "M-.98 .58 A1.21 1.21 0 1 1 .98 .58 Q0 1.12 -.98 .58 Z";
const FRISUR = "M-.95 .02 Q-1.1 -.3 -.98 -.5 Q-1.08 -.8 -.8 -.88 Q-.7 -1.14 -.44 -1.05 Q-.24 -1.24 -.02 -1.08 Q.24 -1.2 .4 -1.02 Q.68 -1.04 .74 -.82 Q.98 -.7 .92 -.46 Q1 -.3 .95 -.12 Q.86 -.44 .62 -.52 Q0 -.68 -.6 -.46 Q-.86 -.32 -.95 .02 Z";
// Glut auf der Scheibe beim Super: Saum am Kuppelrand, davor ein durchsichtiger Widerschein; Pfad, Breite, Farbe, Deckkraft
const GLUT = [["M-.2 -1.28 A1.22 1.22 0 0 1 .8 .84", 0.2, "#ff7a1a", 1], ["M.16 -1.3 A1.23 1.23 0 0 1 .98 .66", 0.085, "#ffd84d", 1], ["M.72 -.8 A1.02 1.02 0 0 1 1 .12", 0.11, "#ffe9a8", 0.6]];
const TROPFEN = "M0 -.2 Q.17 .03 .14 .12 Q.08 .24 0 .24 Q-.08 .24 -.14 .12 Q-.17 .03 0 -.2 Z";
/** Kummer 0..1 (die gemeinsame Träne ist aus, im Helm fällt nichts) */
const kummer = M => Math.min(1, Math.max(0, -M.s - 0.35) / 0.6) * Math.max(0, 1 - M.o * 2);
const antenne = K => { const { M } = K, t = K.ruhig ? 0 : K.t; return Math.sin(t * 3) * 0.05 - kummer(M) * 0.6 + M.wirbel * Math.sin(t * 5) * 0.35 + M.bogen * Math.sin(t * 11) * 0.55; };
function lampe(M, C) { return M.bogen > 0.5 ? "#5dff9b" : kummer(M) > 0.5 || M.wirbel > 0.5 ? "#8fa0c8" : M.striche > 0.5 || M.hoch > 1.05 || M.v > 0.5 ? "#ffe14d" : C.acc; }

export default {
  kopf: {
    form: KOPFRUND, wangen: "#dd7a58",
    mienen: { ruhe: { oben: 0.04, s: 0.7, bh: 0.35, bt: -0.05 }, erleichtert: { atem: 0, o: 0.4 }, traurig: { traene: 0 }, jubel: { w: 1.45 } },
    augen: { x: 0.29, y: 0.05, rx: 0.275, ry: 0.32 }, braue: { x: 0.32, y: -0.37, l: 0.25, h: 0.095, col: "#1d2030", kante: "#dfa67c" }, mund: { y: 0.57, b: 0.28, h: 0.36, unten: 0.8 },
    orte: { kopf: [1.16, -0.66, -0.35], hoch: [1.3, -0.7, 0.15], tropfen: [-0.72, -0.1], striche: [1.5, 1.5] },
    umriss: () => [svgPfad(RAND), svgPfad(KRAGEN), oval(-1.27, 0, 0.2, 0.3)],
    hinten(K) { teil(K, svgPfad(GLAS), "#8fd0f5", 1, 0.12, 0.2); },
    vorn(K) {
      const { c, w } = K, kuppel = svgPfad(GLAS);
      teil(K, svgPfad(FRISUR), HAAR, 1, 0.09, 0.3);
      if (!K.klein) kopfLinie(c, svgPfad("M-.76 -.62 Q-.7 -.8 -.52 -.84 M-.34 -.86 Q-.2 -1 -.02 -.9 M.2 -.88 Q.36 -.94 .5 -.78"), 0.055, HELL);
      // Kuppelrand mit Spiegelung, Ohrkapsel, Kragen
      kopfLinie(c, kuppel, w * 2.2, "#f4f8ff"); kopfLinie(c, svgPfad(RAND), w * 1.1);
      if (!K.klein) kopfLinie(c, svgPfad(K.li < 0 ? "M-1.02 -.42 A1.09 1.09 0 0 1 -.66 -.92" : "M1.02 -.42 A1.09 1.09 0 0 0 .66 -.92"), 0.1, "rgba(255,255,255,.9)");
      teil(K, oval(-1.27, 0, 0.18, 0.28), ANZUG, 1, 0.06); if (!K.klein) kopfLinie(c, svgPfad("M-1.27 -.1 L-1.27 .1"), 0.07, K.C.acc);
      teil(K, svgPfad(KRAGEN), ANZUG, 1, 0.09);
      drin(c, svgPfad(KRAGEN), () => { const s = svgPfad("M-1.3 .73 Q-.6 1.11 0 1.11 Q.6 1.11 1.3 .73"); if (!K.klein) kopfLinie(c, s, 0.15 + w, INK); kopfLinie(c, s, 0.15, K.C.acc); });
      kopfLinie(c, svgPfad(KRAGEN), w);
    },
    bewegt(K) {
      const { c, M, w } = K, a = antenne(K), l = K.uhr ? 0.4 : 0.2, x = -0.5 + Math.sin(a - 0.3) * l, y = -1.16 - Math.cos(a - 0.3) * l, stab = new Path2D(), L = lampe(M, K.C), knopf = oval(x, y, 0.135);
      stab.moveTo(-0.5, -1.16); stab.quadraticCurveTo(-0.5 - l * 0.12, -1.16 - l * 0.5, x, y);
      return { rand: [[stab, 0.08], knopf], malen() {
        kopfLinie(c, stab, 0.08 + w); kopfLinie(c, stab, 0.07, "#cfd8ea");
        flaeche(c, knopf, L); kopfLinie(c, knopf, w * 0.9); glanz(c, x + K.li * 0.04, y - 0.05, 0.035, 0.03, 0, 0.9);
      } };
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M-.06 .37 Q.03 .43 .12 .37"), w * 0.85, INK); c.restore(); },
    ueber(K) {
      const { c, M, w } = K, t = K.ruhig ? 0.35 : K.t, hauch = Math.max(M.v * 0.75, M.oben > 0.9 && M.o > 0.1 ? 1 : 0, M.hoch > 1.05 ? 0.6 : 0), deck = c.globalAlpha;
      if (M.z > 0.05 || hauch > 0.05) drin(c, svgPfad(INNEN), () => {
        if (M.z > 0.05) for (const [d, b, col, a] of GLUT) { c.globalAlpha = deck * a * Math.min(1, M.z); kopfLinie(c, svgPfad(d), b, col); }
        if (hauch > 0.05) { // läuft weich aus
          const f = 0.9 + 0.1 * Math.sin(t * 2.2), g = c.createRadialGradient(0, 0, 0, 0, 0, 0.62); for (const [o, d] of [[0, 0.85], [0.35, 0.68], [0.7, 0.24], [1, 0]]) g.addColorStop(o, `rgba(244,251,255,${d})`);
          c.save(); c.globalAlpha = deck * Math.min(1, hauch); c.translate(1.02, 0.34); c.scale(0.8 * f, f); flaeche(c, oval(0, 0, 0.62), g); c.restore();
        }
      });
      if (kummer(M) > 0.3) for (let i = 0; i < 2; i++) { // Tränen quellen am Auge hervor, lösen sich und schweben im Helm nach oben
        const f = K.ruhig ? 0.12 + i * 0.5 : (t * 0.3 + i * 0.5) % 1, los = Math.max(0, f - 0.25) / 0.75, g = (0.5 + los * 0.35) * (K.klein ? 1.3 : 1) * Math.min(1, f * 5, (1 - f) * 6), p = svgPfad(TROPFEN);
        c.save(); c.translate(-0.42 - los * 0.3 - Math.sin(los * 5) * 0.05, 0.22 - los * 0.72); c.rotate(-los * 0.5); c.scale(g, g); kopfLinie(c, p, w * 1.7); flaeche(c, p, "#6fd6ff"); flaeche(c, oval(K.li * 0.05, 0.08, 0.04, 0.06), "#fff"); c.restore();
      }
    },
  },
  // Meteor: breite, dunkle Glut mit Gesteinsbrocken
  spur(c, o) {
    flamme(c, o.B, o.r, [["#a3200f", 2.5, 0.95], ["#ff5a1f", 2, 0.75], ["#ffb02e", 1.5, 0.5]], o.t, 0.45, 5);
    stuecke(c, o.B, 4, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 96, p.y + p.ny * (z - 0.5) * 96, z * 6 + k * 6, () => { const s = 7 + z * 8; shape(c, poly([[-s, -s * 0.5], [0, -s], [s, -s * 0.3], [s * 0.7, s * 0.8], [-s * 0.6, s * 0.9]]), "#5b3a33", INK, 4); }));
    kern(c, o, "#ffe9b0", 1.3);
  },
  // Warnung am Boden, wo der Meteor einschlägt
  dazu(c, b, t) { if (b.fxP !== 2) warnkreis(c, b.fxTX, t); },
};
