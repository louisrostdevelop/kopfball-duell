// Tank: grimmiger Brocken mit weichem Kern. Glatze mit Schweißband, buschige Brauen, Lockenbart; der Schnurrbart spielt mit.
import { flaeche, G, glanz, INK, kern, KOPFRUND, kopfLinie, mund, oval, stuecke, svgPfad, teil, wolke } from "../../zeichnen.js";

const BART = "#a94f22", HELL = "#d98244", BUSCH = "#8a3c18";
const VOLLBART = "M-.96 -.02 Q-1.1 .46 -.93 .7 Q-.88 .98 -.63 .97 Q-.48 1.2 -.22 1.1 Q.04 1.3 .27 1.11 Q.54 1.19 .67 .95 Q.93 .95 .96 .68 Q1.1 .44 .96 -.02 Q.84 .36 .6 .34 Q.16 .24 -.3 .34 Q-.78 .38 -.96 -.02 Z";

export default {
  kopf: {
    form: KOPFRUND, wangen: "#e58a6a",
    mienen: {
      ruhe: { oben: 0.13, lidT: 0.4, bh: -0.12, bt: 0.62, s: -0.32, w: 0.9 }, jubel: { bh: 0.55, o: 1.05 }, gespannt: { bt: 0.25 }, kampf: { o: 0.52 }, anstrengung: { o: 0.44 }, angst: { o: 0.3 }, traurig: { o: 0.2, w: 0.8, traene: 0 },
    },
    augen: { x: 0.285, y: -0.03, rx: 0.255, ry: 0.27 }, braue: { x: 0.31, y: -0.38, l: 0.31, h: 0.17, col: BUSCH, kante: "#f3bd8e" }, mund: { y: 0.57, b: 0.29, h: 0.4 },
    umriss: () => [svgPfad(VOLLBART)],
    vorn(K) {
      const { c } = K, B = svgPfad("M-.87 -.43 Q0 -.83 .87 -.43 L.75 -.62 Q0 -1 -.75 -.62 Z");
      glanz(c, K.li * 0.24, -0.86, 0.17, 0.042, K.li * 0.3, 0.9);
      teil(K, B, K.C.acc, 1, 0.06);
      teil(K, svgPfad(VOLLBART), BART, 1, 0.14, 0.3);
      if (!K.klein) for (const d of ["M-.74 .52 Q-.72 .7 -.58 .76", "M-.4 .82 Q-.34 .95 -.2 .96", "M.8 .48 Q.84 .64 .72 .72", "M.5 .86 Q.44 .96 .32 .97"]) kopfLinie(c, svgPfad(d), 0.055, HELL);
    },
    gesicht: {
      mund(K) { // Mund sitzt in hellerem Bart, damit er sich absetzt
        const { M, c } = K, x = K.gx, y = 0.57 + (M.s < 0 ? 0.03 : 0);
        if (!K.klein) flaeche(c, oval(x, y + M.o * 0.08, 0.34 + M.w * 0.06, 0.2 + M.o * 0.08), "#8c3d19");
        mund(K, x, y, { b: 0.29, h: 0.4, unten: 0.94 });
      },
    },
    ueber(K) { // Schnurrbart: hebt und teilt sich mit dem Mund, darüber die Knollennase
      const { c, M, w, gx } = K, hoch = Math.max(M.o * 0.1, M.s < 0 ? -M.s * 0.05 : 0), kipp = -0.1 * M.s - M.o * 0.12;
      for (const s of [-1, 1]) {
        c.save(); c.translate(gx + s * M.o * 0.035, 0.41 - hoch); c.scale(s, 1); c.rotate(kipp);
        const p = svgPfad("M-.02 -.08 Q.24 -.2 .48 .02 Q.56 .1 .62 0 Q.62 .24 .36 .17 Q.12 .13 -.02 .07 Z"); flaeche(c, p, "#c9682f"); if (!K.klein) kopfLinie(c, svgPfad("M.12 -.05 Q.28 -.08 .4 .03"), 0.05, "#eda063"); kopfLinie(c, p, w * 0.8); c.restore();
      }
      const n = oval(gx + 0.05, 0.27 - hoch * 0.4, 0.17, 0.125); teil(K, n, "#ef9a78", 0.8, 0.05); if (!K.klein) glanz(c, gx + 0.05 + K.li * 0.06, 0.22 - hoch * 0.4, 0.045, 0.03);
    },
  },
  // Riesenball: Druckwellen vor sich her, Staub am Boden
  spur(c, o) {
    const tief = G - o.y < o.r * 3;
    stuecke(c, o.B, 4, (p, k) => { const w = Math.atan2(p.ny, p.nx) - Math.PI / 2, r = o.r * (1.05 - k * 0.35); for (const [lw, col] of [[22, INK], [14, k < 0.4 ? "#ffd27a" : "#ff9f43"]]) { c.lineWidth = lw * (1 - k * 0.6); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.arc(p.x, p.y, r, w + Math.PI - 0.95, w + Math.PI + 0.95); c.stroke(); } });
    if (tief) stuecke(c, o.B, 5, (p, k, z) => wolke(c, p.x + (z - 0.5) * 50, G - 6 - k * 26, 10 + k * 14, "#e7d3b4"));
    kern(c, o, "#ffd9a0", 1.12);
  },
};
