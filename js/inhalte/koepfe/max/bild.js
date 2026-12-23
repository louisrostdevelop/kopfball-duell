// Max: Astronaut. Glaskuppel mit breitem Kragen, Funkantenne mit Lampe. Im Helm gilt Schwerelosigkeit: Tränen schweben nach
// oben. Der Atem beschlägt das Glas, beim Super glüht die Kuppel wie beim Wiedereintritt, die Lampe zeigt die Laune.
import { drin, flaeche, flamme, gedreht, glanz, INK, kern, KOPFRUND, linie, oval, poly, shape, stuecke, svgPfad, teil, warnkreis } from "../../zeichnen.js";

const HAAR = "#2a2d3e", HELL = "#5b617f", ANZUG = "#f3f6ff";
const GLAS = "M0 -1.38 A1.3 1.3 0 1 1 0 1.22 A1.3 1.3 0 1 1 0 -1.38 Z", KRAGEN = "M-1.22 .54 Q0 1.24 1.22 .54 Q1.42 .74 1.22 1.02 Q.7 1.4 0 1.4 Q-.7 1.4 -1.22 1.02 Q-1.42 .74 -1.22 .54 Z";
// Innenraum der Kuppel über dem Kragen
const INNEN = "M-1.02 .6 A1.2 1.2 0 1 1 1.02 .6 Q0 1.12 -1.02 .6 Z";
const FRISUR = "M-.95 .02 Q-1.1 -.3 -.98 -.5 Q-1.08 -.8 -.8 -.88 Q-.7 -1.14 -.44 -1.05 Q-.24 -1.24 -.02 -1.08 Q.24 -1.2 .4 -1.02 Q.68 -1.04 .74 -.82 Q.98 -.7 .92 -.46 Q1 -.3 .95 -.12 Q.86 -.44 .62 -.52 Q0 -.68 -.6 -.46 Q-.86 -.32 -.95 .02 Z";
const TROPFEN = "M0 -.12 Q.13 -.12 .12 .02 Q.1 .13 -.01 .12 Q-.13 .12 -.12 0 Q-.11 -.1 0 -.12 Z";
/** Kummer 0..1 (die gemeinsame Träne ist aus, im Helm fällt nichts) */
const kummer = M => Math.min(1, Math.max(0, -M.s - 0.35) / 0.6) * Math.max(0, 1 - M.o * 2);
const antenne = K => { const { M } = K, t = K.ruhig ? 0 : K.t; return Math.sin(t * 3) * 0.05 - kummer(M) * 0.6 + M.wirbel * Math.sin(t * 5) * 0.35 + M.bogen * Math.sin(t * 12) * 0.16; };
function lampe(M, C) { return M.bogen > 0.5 ? "#5dff9b" : kummer(M) > 0.5 || M.wirbel > 0.5 ? "#8fa0c8" : M.striche > 0.5 || M.hoch > 1.05 || M.v > 0.5 ? "#ffe14d" : C.acc; }

export default {
  kopf: {
    form: KOPFRUND, wangen: "#dd7a58",
    mienen: { ruhe: { oben: 0.04, s: 0.7, bh: 0.35, bt: -0.05 }, erleichtert: { atem: 0, o: 0.4 }, traurig: { traene: 0 }, jubel: { w: 1.45 } },
    augen: { x: 0.29, y: 0.05, rx: 0.275, ry: 0.32 }, braue: { x: 0.32, y: -0.37, l: 0.25, h: 0.095, col: "#1d2030", kante: "#dfa67c" }, mund: { y: 0.57, b: 0.28, h: 0.36, unten: 0.8 },
    umriss: () => [svgPfad(GLAS), svgPfad(KRAGEN), oval(-1.27, 0, 0.2, 0.3)],
    hinten(K) { teil(K, svgPfad(GLAS), "#bfe6ff", 1, 0.12, 0.2); },
    vorn(K) {
      const { c, w } = K, kuppel = svgPfad(GLAS);
      teil(K, svgPfad(FRISUR), HAAR, 1, 0.09, 0.3);
      if (!K.klein) linie(c, svgPfad("M-.76 -.62 Q-.7 -.8 -.52 -.84 M-.34 -.86 Q-.2 -1 -.02 -.9 M.2 -.88 Q.36 -.94 .5 -.78"), 0.055, HELL);
      // Kuppelrand mit Spiegelung, Ohrkapsel, Kragen
      linie(c, kuppel, w * 2.5); linie(c, kuppel, w * 1.25, "#f4f8ff");
      linie(c, svgPfad(K.li < 0 ? "M-1.08 -.34 A1.13 1.13 0 0 1 -.62 -1.02 M-.42 -1.12 L-.36 -1.15" : "M1.08 -.34 A1.13 1.13 0 0 0 .62 -1.02 M.42 -1.12 L.36 -1.15"), 0.1, "rgba(255,255,255,.95)");
      teil(K, oval(-1.27, 0, 0.18, 0.28), ANZUG, 1, 0.06); if (!K.klein) linie(c, svgPfad("M-1.27 -.1 L-1.27 .1"), 0.07, K.C.acc);
      teil(K, svgPfad(KRAGEN), ANZUG, 1, 0.09);
      drin(c, svgPfad(KRAGEN), () => { const s = svgPfad("M-1.3 .8 Q-.6 1.2 0 1.2 Q.6 1.2 1.3 .8"); if (!K.klein) linie(c, s, 0.15 + w, INK); linie(c, s, 0.15, K.C.acc); });
      linie(c, svgPfad(KRAGEN), w);
    },
    bewegt(K) {
      const { c, M, w } = K, a = antenne(K), x = -0.5 + Math.sin(a - 0.3) * 0.4, y = -1.18 - Math.cos(a - 0.3) * 0.4, stab = new Path2D(), L = lampe(M, K.C), knopf = oval(x, y, 0.125);
      stab.moveTo(-0.5, -1.16); stab.quadraticCurveTo(-0.54, -1.32, x, y);
      return { rand: [[stab, 0.08], knopf], malen() {
        linie(c, stab, 0.08 + w); linie(c, stab, 0.07, "#cfd8ea");
        flaeche(c, knopf, L); linie(c, knopf, w * 0.9); glanz(c, x + K.li * 0.04, y - 0.05, 0.035, 0.03, 0, 0.9);
      } };
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); linie(c, svgPfad("M-.06 .37 Q.03 .43 .12 .37"), w * 0.85, INK); c.restore(); },
    ueber(K) {
      const { c, M, w } = K, t = K.ruhig ? 0.35 : K.t, hauch = Math.max(M.v * 0.75, M.oben > 0.9 && M.o > 0.1 ? 1 : 0, M.hoch > 1.05 ? 0.6 : 0), deck = c.globalAlpha;
      if (M.z > 0.05 || hauch > 0.05) drin(c, svgPfad(INNEN), () => {
        if (M.z > 0.05) { c.globalAlpha = deck * Math.min(1, M.z); for (const [b, col] of [[0.6, "#ff7a1a"], [0.42, "#ffb02e"], [0.24, "#fff0a0"]]) linie(c, svgPfad("M.42 -1.31 A1.3 1.3 0 0 1 .9 .86"), b, col); }
        if (hauch > 0.05) { c.globalAlpha = deck * Math.min(1, hauch * 0.85); const f = 0.85 + 0.15 * Math.sin(t * 2.2); for (const [g, d] of [[1, 0.55], [0.7, 0.8]]) flaeche(c, oval(0.98, 0.42, 0.36 * f * g, 0.5 * f * g, 0.25), `rgba(244,251,255,${d})`); }
      });
      if (kummer(M) > 0.3) for (let i = 0; i < 2; i++) { // Tränen schweben im Helm nach oben
        const f = K.ruhig ? 0.3 + i * 0.35 : (t * 0.32 + i * 0.5) % 1, p = svgPfad(TROPFEN); c.save(); c.translate(-0.34 - Math.sin(f * 5 + i) * 0.08 - f * 0.42, 0.24 - f * 1.05); const g = (0.85 + i * 0.3) * (K.klein ? 1.2 : 1) * Math.min(1, f * 6, (1 - f) * 6); c.scale(g, g); linie(c, p, w * 2.6, "#fff"); linie(c, p, w * 1.2); flaeche(c, p, "#6fd6ff"); flaeche(c, oval(K.li * 0.04, -0.04, 0.035), "#fff"); c.restore();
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
