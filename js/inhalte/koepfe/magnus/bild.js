// Magnus: Magnet-Tüftler. Silberne, zurückgekämmte Haare, runde pinke Brille, kleiner Hufeisenmagnet am Ohr. Vor Schreck und beim
// Super stellen sich die Haare magnetisch auf, die Brille rutscht oder hüpft mit der Laune, der Magnet zieht nach vorn.
import { augenpaar, box, flaeche, gedreht, INK, kern, KOPFRUND, linie, misch, oval, shape, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const SILBER = "#9aa3b5", HELL = "#eef2fb", TIEF = "#656e83", ROT = "#ff3b5c", GLAS = { x: 0.325, y: 0.03, rx: 0.3, ry: 0.315 }, AUGE = { x: 0.325, y: 0.05, rx: 0.215, ry: 0.245 };
const KAPPE = "M.93 -.42 Q1.08 -.5 1.04 -.72 Q.98 -1.02 .66 -1.15 Q.36 -1.27 0 -1.22 Q-.62 -1.18 -.92 -.76 Q-1.14 -.4 -1.06 .1 Q-.98 .2 -.88 .12 Q-.84 -.26 -.5 -.45 Q.2 -.72 .72 -.5 Q.84 -.42 .93 -.42 Z";
// Strähnen am Hinterkopf: Ansatz, Winkel gekämmt und aufgestellt, Länge
const STRAEHNEN = [[-0.98, -0.02, 2.75, 3.25, 0.4], [-0.98, -0.34, 2.95, 3.6, 0.46], [-0.82, -0.68, 3.1, 4, 0.5], [-0.5, -0.94, 3.25, 4.4, 0.44], [-0.14, -1.05, 3.24, 4.7, 0.36]];
const ZACKE = "M-.03 -.17 Q.26 -.16 .46 .02 Q.22 .1 -.03 .15", NAHT = "M.12 -1.165 Q-.6 -1.14 -.88 -.74 Q-1.07 -.36 -1.01 .07 L-.88 .05 Q-.84 -.26 -.5 -.5 L.2 -.8 Z";
/** Hufeisen mit Schenkeln bis l */
const huf = l => `M-.12 ${l} L-.12 .06 A.12 .12 0 0 1 .12 .06 L.12 ${l}`;
const GLANZ = "M.86 -.72 Q.5 -1.04 -.04 -1.02 Q-.5 -.98 -.78 -.62 M.5 -.68 Q-.1 -.86 -.62 -.54 Q-.84 -.38 -.92 -.12";

export default {
  kopf: {
    form: KOPFRUND, wangen: "#e79a84",
    mienen: { ruhe: { oben: 0.12, s: 0.45, schief: 0.5, bt: 0.2, ba: 0.5, w: 0.85 }, jubel: { w: 1.4 }, kampf: { bt: 0.95 }, erleichtert: { bh: 0.5 } },
    augen: AUGE, braue: { x: 0.35, y: -0.43, l: 0.28, h: 0.135, col: TIEF }, mund: { y: 0.62, b: 0.27, h: 0.38 },
    umriss: () => [svgPfad(KAPPE)],
    vorn(K) { teil(K, svgPfad(KAPPE), SILBER, 1, 0.09, 0.3); },
    bewegt(K) {
      const { M, c, w } = K, t = K.ruhig ? 0 : K.t, auf = Math.min(1.1, M.striche + M.z * 0.85 + Math.max(0, M.hoch - 1) * 4 + M.bogen * 0.45 + M.v * 0.25) - M.traene * 0.08;
      const lage = STRAEHNEN.map(([x, y, a, b, l], i) => ({ x, y, d: a + (b - a) * auf + Math.sin(t * 2.6 + i * 0.8) * 0.05 + Math.sin(t * 13 + i * 2) * 0.05 * Math.max(0, auf - 0.6), l: l * (1 + auf * 0.12) }));
      const bei = (d, x, y, dreh, sx = 1) => { const p = new Path2D(); p.addPath(svgPfad(d), new DOMMatrix().translate(x, y).rotate(dreh * 180 / Math.PI).scale(sx, 1)); return p; };
      const wege = lage.map(q => bei(ZACKE, q.x, q.y, q.d, q.l / 0.46)), haar = new Path2D();
      const zug = Math.min(1, M.z), dreh = -zug * 1.35 + Math.sin(t * 3.4) * 0.14 * (1 - zug) + M.traene * 0.1, am = d => bei(d, -0.95, 0.4, dreh);
      for (const p of wege) haar.addPath(p);
      return { rand: [haar, [am(huf(0.2)), 0.13 + w]], malen() {
        for (const p of wege) { flaeche(c, p, SILBER); linie(c, p, K.klein ? w * 0.62 : w); }
        flaeche(c, svgPfad(NAHT), SILBER);   // der Ansatz geht in die Kappe über
        if (!K.klein) linie(c, svgPfad(GLANZ), 0.06, HELL);
        linie(c, svgPfad("M-.95 .12 L-.95 .26"), w * 0.9);
        c.lineCap = "butt"; linie(c, am(huf(0.34)), 0.13 + w * 2); linie(c, am(huf(0.3)), 0.13, ROT); linie(c, am("M-.12 .16 L-.12 .29 M.12 .16 L.12 .29"), 0.13, "#f4f6ff"); c.lineCap = "round";
        if (zug > 0.4 && !K.klein) linie(c, am("M-.17 .4 L-.21 .5 M0 .42 L0 .54 M.17 .4 L.21 .5"), 0.05, "#ffe14d");
      } };
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); linie(c, svgPfad("M.02 .3 Q.17 .42 0 .45"), w * 0.8); c.restore(); },
    gesicht: {
      augen(K) {
        const { c, M, w, gx } = K, C = K.C.acc, rutsch = M.traene * 0.13 + M.wirbel * 0.05 + M.v * 0.04 - M.striche * 0.14 - Math.max(0, M.hoch - 1) * 0.3, schraeg = M.wirbel * 0.16 + M.traene * 0.05;
        const glaeser = [-1, 1].map(s => oval(s * GLAS.x, 0, GLAS.rx * (s > 0 ? 0.96 : 1), GLAS.ry)), an = fn => { c.save(); c.translate(gx, GLAS.y - M.hoch * 0.07 + rutsch); c.rotate(schraeg); fn(); c.restore(); };
        an(() => { for (const g of glaeser) flaeche(c, g, misch(K.C.skin, "#ffd3f4", 0.6)); });
        augenpaar(K, AUGE, K.C);
        an(() => {
          const b = svgPfad("M-.6 -.03 L-1.06 -.12 M-.05 -.04 Q0 -.1 .05 -.04"); linie(c, b, 0.08 + w); linie(c, b, 0.075, C);
          for (const g of glaeser) {
            if (M.z > 0.1) { const deck = c.globalAlpha; c.globalAlpha = deck * 0.14 * Math.min(1, M.z); flaeche(c, g, C); c.globalAlpha = deck; }
            linie(c, g, 0.085 + w); linie(c, g, 0.08, C);
          }
          if (!K.klein) for (const s of [-1, 1]) { const p = new Path2D(); p.ellipse(s * GLAS.x, 0, GLAS.rx, GLAS.ry, 0, TAU * (K.li < 0 ? 0.56 : 0.8), TAU * (K.li < 0 ? 0.7 : 0.94)); linie(c, p, 0.035, "#ffd9f6"); }
        });
      },
    },
  },
  // Magnetschuss: Hufeisen zieht den Ball, Feldlinien schließen sich um ihn
  spur(c, o) {
    stuecke(c, o.B, 4, (p, k) => { for (const s of [-1, 1]) for (const [lw, col] of [[14, INK], [8, "#ff4fd8"]]) { c.lineWidth = lw * (1 - k * 0.4); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.arc(p.x, p.y, 20 + k * 32, Math.atan2(p.ny * s, p.nx * s) - 0.55, Math.atan2(p.ny * s, p.nx * s) + 0.55); c.stroke(); } });
    if (o.an) gedreht(c, o.x, o.y, Math.atan2(o.b.vy, o.b.vx), () => {
      const r = o.r * 1.55; c.lineCap = "butt"; for (const [lw, col, e] of [[26, INK, 0.08], [17, "#ff3b5c", 0]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.arc(-2, 0, r, Math.PI * 0.5 - e, Math.PI * 1.5 + e); c.stroke(); }
      for (const s of [-1, 1]) shape(c, box(-3, s * r - 8, 17, 16, 2), "#f2f5ff", INK, 4);
    });
    kern(c, o, "#ffd9f6", 1.2);
  },
};
