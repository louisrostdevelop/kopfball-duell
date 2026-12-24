// Sigma: zurückgegelt, schmale schwarze Brille, halbes Lächeln, Rollkragen. Er zeigt nichts, aber der Kragen verrät ihn: Je mulmiger
// ihm wird, desto höher zieht er ihn, und vorn springt ihm eine Strähne aus der Frisur. Mehr als ein halbes Grinsen gibt es auch beim Tor nicht.
import { augenpaar, brauen, clamp, drin, flaeche, INK, kern, kopfLinie, shape, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const FORM = "M0 -.95 Q.88 -.95 .9 -.2 L.88 .34 Q.84 .6 .5 .86 Q.32 .98 .1 .98 Q-.2 .98 -.42 .86 Q-.84 .62 -.88 .34 L-.9 -.2 Q-.88 -.95 0 -.95 Z";
const HAAR = "M.9 -.3 Q.8 -.6 .5 -.66 Q.1 -.7 -.3 -.5 Q-.6 -.34 -.7 .04 L-.96 .14 Q-1.02 -.02 -1 -.16 L-1.26 -.1 Q-1.12 -.32 -1.12 -.48 L-1.38 -.5 Q-1.18 -.76 -1 -.92 Q-.6 -1.24 .1 -1.2 Q.78 -1.16 .96 -.72 Q1 -.5 .9 -.3 Z";
const SCHWARZ = "#20222e", GLANZ = "#6f7ba3", WOLLE = "#38425c", RIPPE = "#6b7899", BRAUE = { x: 0.31, y: -0.34, l: 0.29, h: 0.14, col: "#16161a", kante: "#f3d3b4" }, E = { x: 0.29, y: -0.13, rx: 0.19, ry: 0.21 };
const GLAS = s => svgPfad(s < 0 ? "M-.58 -.12 L-.05 -.12 L-.08 .08 Q-.11 .14 -.2 .14 L-.44 .14 Q-.54 .13 -.56 .06 Z" : "M.55 -.12 L.05 -.12 L.08 .08 Q.11 .14 .2 .14 L.42 .14 Q.5 .13 .53 .06 Z");
/** Rollkragen, h: 0 unten am Kinn bis 1 über dem Mund */
function kragen(h) {
  const o = 0.84 - h * 0.46, b = 0.66 + h * 0.23, p = new Path2D(); p.moveTo(-b, o); p.quadraticCurveTo(0.04, o + 0.3 - h * 0.08, b + 0.05, o); p.lineTo(0.72, 1.04); p.quadraticCurveTo(0.04, 1.36, -0.66, 1.04); p.closePath(); return p;
}

/** Eigene Lage aus der Miene: kragen 0 bis 1 hochgezogen, rutsch: Brille hängt tiefer, straehne: gelöste Strähne */
function lage(M) {
  const traurig = clamp(-M.lidT / 0.6, 0, 1), pfosten = clamp(-M.s * M.o * 1.4 - 0.2, 0, 1), gespannt = clamp((M.pup - 1) * 7, 0, 1);
  return {
    kragen: clamp(M.tropfen * 0.95 + traurig * 0.5 + M.striche * 0.12 + (M.kneif + M.wirbel) * 0.1, 0, 1.05),
    rutsch: clamp(gespannt * 0.8 + M.tropfen * 0.1 + traurig * 1.05 + pfosten * 0.95 + M.striche * 1.05 + M.wirbel * 0.9, 0, 1.1),
    straehne: clamp(M.tropfen * 0.85 + traurig + pfosten + M.striche * 0.9 + M.wirbel, 0, 1.1),
  };
}

export default {
  kopf: {
    form: FORM, wangen: false,
    mienen: {
      ruhe: { oben: 0, s: 0.25, schief: 0.9, w: 0.9, bt: 0.42, ba: 0.75, bh: -0.1 },
      gespannt: { ba: 1.9, bh: 0.1, bt: 0.15, o: 0, s: 0.4, schief: 1 },
      angst: { w: 0.8, v: 0, s: 0 },
      jubel: { s: 0.5, schief: 1, o: 0.42, z: 1, w: 1.35, hoch: 0, bh: 0.45, ba: 1.5, bt: 0.1 },
      traurig: { oben: 0.2, traene: 0, s: -0.7, schief: 0.5, bt: -0.8 },
      pfosten: { hoch: 0, o: 0.8, w: 0.8 },
      erleichtert: { s: 0.4, o: 0.16, schief: 0.8, w: 0.9 },
      kampf: { s: -0.2, w: 1.35, o: 0.55 },
      schreck: { hoch: 0, o: 0.75 },
    },
    augen: E, mund: { y: 0.5, b: 0.27, h: 0.4, unten: 0.86 }, braue: BRAUE,
    umriss: () => [svgPfad(HAAR), kragen(0)],
    vorn(K) {
      teil(K, svgPfad(HAAR), SCHWARZ, 1, 0.1);
      if (K.klein) kopfLinie(K.c, svgPfad("M.5 -.94 Q-.2 -1.06 -.88 -.5"), 0.12, GLANZ);
      else for (const d of ["M.66 -.86 Q0 -1.08 -.86 -.42", "M.3 -1.06 Q-.5 -1.08 -1.04 -.62", "M.3 -.78 Q-.3 -.8 -.72 -.22"]) kopfLinie(K.c, svgPfad(d), 0.05, GLANZ);
    },
    bewegt(K) { // gelöste Strähne: springt vorn aus dem Haar und hängt neben dem Gesicht, die Augen bleiben frei
      const f = lage(K.M).straehne, { c } = K; if (f < 0.08) return null;
      const wo = new DOMMatrix().translate(0.72, -0.86).rotate(((K.ruhig ? 0 : Math.sin(K.t * 4) * 0.05) - 0.7 * (1 - f)) * 57.3).scale(f), p = new Path2D(); p.addPath(svgPfad("M-.2 -.08 Q.16 -.36 .42 -.08 Q.62 .16 .44 .62 Q.4 .3 .24 .2 Q.1 .12 -.02 .26"), wo);
      return { rand: [p], malen() {
        flaeche(c, p, SCHWARZ); kopfLinie(c, p, K.w * (K.klein ? 0.62 : 1));
        if (!K.klein) drin(c, p, () => { c.transform(wo.a, wo.b, wo.c, wo.d, wo.e, wo.f); kopfLinie(c, svgPfad("M.02 -.1 Q.24 -.18 .38 .02 Q.46 .14 .45 .28"), 0.05, GLANZ); });
      } };
    },
    gesicht: {
      augen(K) {
        const { c, M, w, gx } = K, tief = lage(M).rutsch;
        if (tief > 0.3) augenpaar(K, E, K.C);
        c.save(); c.translate(gx, -0.03 + tief * 0.22);
        for (const s of [-1, 1]) {
          const p = GLAS(s), x = s * 0.31; flaeche(c, p, "#101014");
          // Glanz: ein Lichtstreifen, der ab und zu durchläuft; beim Blinzeln nur ein Strich
          if (M.oben > 0.45) kopfLinie(c, svgPfad(`M${x - 0.14} .03 L${x + 0.14} .03`), 0.045, "#8d9ac4");
          else { const u = K.ruhig || !K.uhr ? 0.3 : Math.min(1, ((K.t * 0.4) % 1) * 2.4), m = x + (u - 0.5) * 0.3; kopfLinie(c, svgPfad(`M${(m - 0.05).toFixed(2)} .05 L${(m + 0.05).toFixed(2)} -.05`), 0.06, "#dbe4ff"); }
          kopfLinie(c, p, w);
        }
        kopfLinie(c, svgPfad("M-.62 -.11 L.6 -.11 M-.6 -.1 L-.96 -.03"), w * 1.2); c.restore();
      },
      brauen(K) {
        const { c, M } = K;
        c.save(); c.translate(0, M.oben * 0.05 - (lage(M).rutsch > 0.3 ? 0.1 : 0)); brauen(K, BRAUE); c.restore();
      },
    },
    nase({ c, w, gx, M }) { if (lage(M).rutsch < 0.3) kopfLinie(c, svgPfad(`M${(gx + 0.02).toFixed(2)} .14 L${(gx + 0.09).toFixed(2)} .27 L${(gx - 0.02).toFixed(2)} .29`), w * 0.7); },
    ueber(K) {
      const { c, M, w } = K, h = lage(M).kragen, p = kragen(h), o = 0.84 - h * 0.46; teil(K, p, WOLLE, 1, 0.07);
      if (!K.klein) { for (const x of [-0.42, -0.18, 0.06, 0.3, 0.54]) { const a = Math.abs(x - 0.05); kopfLinie(c, svgPfad(`M${(x * (1 + h * 0.2)).toFixed(2)} ${(o + 0.2 - a * 0.22 + h * 0.02).toFixed(2)} L${x} ${(1.15 - a * 0.2).toFixed(2)}`), w * 0.55, RIPPE); } }
    },
  },
  // Ghosting: gelesen, aber keine Antwort: Sprechblasen verblassen
  spur(c, o) {
    stuecke(c, o.B, 8, (p, k) => { const x = p.x, y = p.y - 8 - k * 30; shape(c, q => { q.moveTo(x - 26, y - 15); q.lineTo(x + 26, y - 15); q.lineTo(x + 26, y + 13); q.lineTo(x - 8, y + 13); q.lineTo(x - 18, y + 25); q.lineTo(x - 18, y + 13); q.lineTo(x - 26, y + 13); q.closePath(); }, "#eef1fa", INK, 4); c.fillStyle = "#7f8bab"; c.beginPath(); for (const d of [-13, 0, 13]) { c.moveTo(x + d + 4, y); c.arc(x + d, y, 4, 0, TAU); } c.fill(); });
    kern(c, o, "#eef1fa", 1.3);
  },
};
