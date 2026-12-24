// Magnus: Magnet-Tüftler. Silberne, zurückgekämmte Haare, runde pinke Brille, Hufeisenmagnet als Ohrring. Vor Schreck und beim
// Super stellen sich die Haare vom Nacken bis zur Tolle magnetisch auf, die Brille rutscht oder hüpft mit der Laune, der Magnet zieht nach vorn.
import { augenpaar, box, flaeche, gedreht, INK, kern, KOPFRUND, kopfLinie, misch, oval, shape, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const SILBER = "#9aa3b5", HELL = "#eef2fb", TIEF = "#656e83", ROT = "#ff3b5c", GLAS = { x: 0.325, y: 0.03, rx: 0.3, ry: 0.315 }, AUGE = { x: 0.325, y: 0.045, rx: 0.215, ry: 0.245 };
// Von hier läuft die gemeinsame Träne: unter dem gerutschten Glas
const TRAENE = { x: 0.325, y: 0.5, rx: 0.2, ry: 0.1 };
const KAPPE = "M.93 -.42 Q1.08 -.5 1.04 -.72 Q.98 -1.02 .66 -1.15 Q.36 -1.27 0 -1.22 Q-.62 -1.18 -.92 -.76 Q-1.14 -.4 -1.06 .1 Q-.98 .2 -.88 .12 Q-.84 -.26 -.5 -.45 Q.2 -.72 .72 -.5 Q.84 -.42 .93 -.42 Z";
// Strähnen vom Nacken bis zur Tolle: Ansatz, Winkel gekämmt und aufgestellt, Länge; die letzten drei verschwinden gekämmt in der Haube
const STRAEHNEN = [[-0.98, -0.02, 2.75, 3.25, 0.4], [-0.98, -0.34, 2.95, 3.6, 0.46], [-0.82, -0.68, 3.1, 4, 0.5], [-0.5, -0.94, 3.25, 4.4, 0.44], [-0.14, -1.05, 3.24, 4.7, 0.36], [0.24, -1.04, 3.45, 5, 0.42], [0.58, -0.97, 3.6, 5.35, 0.44], [0.84, -0.74, 3.8, 5.75, 0.42]];
const ZACKE = "M-.03 -.17 Q.26 -.16 .46 .02 Q.22 .1 -.03 .15", NAHT = "M.12 -1.165 Q-.6 -1.14 -.88 -.74 Q-1.07 -.36 -1.01 .07 L-.88 .05 Q-.84 -.26 -.5 -.5 L.2 -.8 L.72 -.68 L.97 -.74 Q.93 -.95 .64 -1.085 Q.36 -1.2 .12 -1.165 Z", NAHT_VORN = "M.1 -1.12 L.62 -1.05 L.9 -.82 L1 -.66 Q.86 -.5 .7 -.62 L.1 -.85 Z";
/** Hufeisen mit Schenkeln bis l */
const huf = l => `M-.12 ${l} L-.12 .06 A.12 .12 0 0 1 .12 .06 L.12 ${l}`;
const GLANZ = "M.86 -.72 Q.5 -1.04 -.04 -1.02 Q-.5 -.98 -.78 -.62 M.5 -.68 Q-.1 -.86 -.62 -.54 Q-.84 -.38 -.92 -.12";

export default {
  kopf: {
    form: KOPFRUND, wangen: false,
    mienen: { ruhe: { oben: 0.12, s: 0.45, schief: 0.5, bt: 0.2, ba: 0.5, w: 0.85 }, jubel: { w: 1.4 }, kampf: { bt: 0.95 }, erleichtert: { bh: 0.5 } },
    augen: TRAENE, braue: { x: 0.35, y: -0.43, l: 0.28, h: 0.135, col: TIEF }, mund: { y: 0.62, b: 0.27, h: 0.38 },
    umriss: () => [svgPfad(KAPPE), oval(-0.9, 0.08, 0.16, 0.2)],
    vorn(K) {
      for (const [x, y] of [[-0.36, 0.38], [0.66, 0.38]]) flaeche(K.c, oval(x, y, 0.13, 0.085), "#e79a84");
      teil(K, svgPfad(KAPPE), SILBER, 1, 0.09, 0.3); teil(K, oval(-0.9, 0.08, 0.16, 0.2), K.C.skin, 0.9, 0.05); if (!K.klein) kopfLinie(K.c, svgPfad("M-.95 0 Q-.83 .02 -.88 .15"), K.w * 0.6);
    },
    bewegt(K) {
      const { M, c, w } = K, t = K.ruhig ? 0 : K.t, auf = Math.min(1.1, M.striche + M.z * 0.85 + Math.max(0, M.hoch - 1) * 4 + M.bogen * (0.45 + Math.sin(t * 11) * 0.25) + M.v * 0.25 + M.kneif * 0.1) - M.traene * 0.08;
      const lage = STRAEHNEN.map(([x, y, a, b, l], i) => ({ x, y, d: a + (b - a) * auf + Math.sin(t * 2.6 + i * 0.8) * 0.05 + Math.sin(t * 13 + i * 2) * 0.05 * Math.max(0, auf - 0.6), l: l * (i > 4 ? Math.max(0, Math.min(1, auf * 1.6)) : 1) * (1 + auf * 0.12) })).filter(q => q.l > 0.08);
      const bei = (d, x, y, dreh, sx = 1) => { const p = new Path2D(); p.addPath(svgPfad(d), new DOMMatrix().translate(x, y).rotate(dreh * 180 / Math.PI).scale(sx, 1)); return p; };
      const wege = lage.map(q => bei(ZACKE, q.x, q.y, q.d, q.l / 0.46)), haar = new Path2D();
      const zug = Math.min(1, M.z), dreh = -zug * 1.15 + Math.sin(t * 3.4) * 0.14 * (1 - zug) + Math.sin(t * 11) * 0.35 * M.bogen + M.traene * 0.1, gr = K.klein ? 1.5 : 1.3, am = d => { const p = new Path2D(); p.addPath(svgPfad(d), new DOMMatrix().translate(-0.95, 0.31).rotate(dreh * 180 / Math.PI).scale(gr).translate(0, 0.14)); return p; };
      for (const p of wege) haar.addPath(p);
      return { rand: [haar, [am(huf(0.22)), 0.13 * gr]], malen() {
        flaeche(c, haar, SILBER); kopfLinie(c, haar, K.klein ? w * 0.62 : w);
        for (const d of [NAHT, NAHT_VORN]) flaeche(c, svgPfad(d), SILBER);   // der Ansatz geht in die Kappe über
        if (!K.klein) kopfLinie(c, svgPfad(GLANZ), 0.06, HELL);
        c.lineCap = "butt"; kopfLinie(c, am(huf(0.34)), 0.13 * gr + w * 1.6); kopfLinie(c, am(huf(0.3)), 0.13 * gr, ROT); kopfLinie(c, am("M-.12 .15 L-.12 .3 M.12 .15 L.12 .3"), 0.13 * gr, "#f4f6ff"); c.lineCap = "round";
        const ring = oval(-0.95, 0.31, 0.085); kopfLinie(c, ring, 0.05 + w * 1.1); kopfLinie(c, ring, 0.055, "#ffd23c");
        if (zug > 0.4 && !K.klein) kopfLinie(c, am("M-.17 .4 L-.21 .5 M0 .42 L0 .54 M.17 .4 L.21 .5"), 0.05, "#ffe14d");
      } };
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M.02 .3 Q.17 .42 0 .45"), w * 0.8); c.restore(); },
    gesicht: {
      augen(K) {
        const { c, M, w, gx } = K, C = K.C.acc, t = K.ruhig ? 0 : K.t, schreck = Math.max(M.striche, Math.min(1, Math.max(0, M.hoch - 1) * 4));
        // vor Schreck hüpft sie nach vorn und wird größer, die Augen bleiben im Glas; beim Tor wippt sie auf der Nase
        const rutsch = M.traene * 0.11 + M.wirbel * 0.05 + M.v * 0.04 - M.bogen * Math.abs(Math.sin(t * 5.5)) * 0.13, schraeg = M.wirbel * 0.16 + M.traene * 0.05 + M.bogen * Math.sin(t * 11) * 0.1, gross = 1 + schreck * 0.13;
        const glaeser = [-1, 1].map(s => oval(s * GLAS.x, 0, GLAS.rx * (s > 0 ? 0.96 : 1), GLAS.ry)), an = fn => { c.save(); c.translate(gx, GLAS.y - M.hoch * 0.07 + rutsch); c.rotate(schraeg); c.scale(gross, gross); fn(); c.restore(); };
        an(() => { for (const g of glaeser) flaeche(c, g, misch(K.C.skin, "#ffd3f4", 0.6)); });
        augenpaar(K, AUGE, K.C);
        an(() => {
          const b = svgPfad("M-.6 -.03 L-1.06 -.12 M-.05 -.04 Q0 -.1 .05 -.04"); kopfLinie(c, b, 0.08 + w); kopfLinie(c, b, 0.075, C);
          for (const g of glaeser) {
            if (M.z > 0.1) { const deck = c.globalAlpha; c.globalAlpha = deck * 0.14 * Math.min(1, M.z); flaeche(c, g, C); c.globalAlpha = deck; }
            kopfLinie(c, g, 0.085 + w); kopfLinie(c, g, 0.08, C);
          }
          if (!K.klein) for (const s of [-1, 1]) { const p = new Path2D(); p.ellipse(s * GLAS.x, 0, GLAS.rx, GLAS.ry, 0, TAU * (K.li < 0 ? 0.56 : 0.8), TAU * (K.li < 0 ? 0.7 : 0.94)); kopfLinie(c, p, 0.035, "#ffd9f6"); }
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
