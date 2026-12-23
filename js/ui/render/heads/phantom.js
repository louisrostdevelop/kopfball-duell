// Phantom: schelmischer Geist. Kapuze mit lebendiger Spitze und welligem Geistersaum, blasses Gesicht, ein Zähnchen. Bei Angst und
// Kummer rutscht die Kapuze über die Augen, vor Schreck steht die Spitze zu Berge.
import { brauen, drin, flaeche, linie, oval, pf, teil } from "../gesicht.js";

const TIEF = "#2f2458", SCHATTEN = "#433669", HELL = "#9684cc", FORM = "M.1 -.72 C.6 -.72 .9 -.4 .9 .1 C.9 .6 .56 .9 .12 .9 C-.36 .9 -.7 .58 -.7 .1 C-.7 -.4 -.36 -.72 .1 -.72 Z";
const KAPUZE = "M-.98 .3 C-1.08 -.6 -.62 -1.04 .06 -1.04 C.72 -1.04 1.14 -.56 1.07 .26 C1.06 .6 1.2 .82 1.16 1.02 Q.98 .92 .84 1.05 Q.66 1.2 .5 1.05 Q.3 .96 .12 1.1 Q-.08 1.2 -.24 1.06 Q-.42 .95 -.6 1.08 Q-.82 1.18 -.92 1 Q-1.04 .9 -1.2 1 Q-1.02 .7 -.98 .3 Z";
const klemm = v => Math.max(0, Math.min(1, v));
/** Kapuzenspitze: innere Kante, Spitze, äußere Kante als Punkte je Laune, dazwischen stetig gemischt */
const RUHIG = [-0.84, -0.8, -0.76, -1.02, -0.86, -1.27, -1.34, -1.12, -1.08, -1.66, -0.5, -1.52, 0.1, -1.4];
const SPITZEN = {
  froh: [-0.8, -0.8, -0.6, -1.08, -0.5, -1.4, -0.46, -1.86, -0.12, -1.6, 0.02, -1.32, 0.2, -1.06],
  schreck: [-0.74, -0.9, -0.44, -1.12, -0.46, -1.5, 0.06, -1.9, -0.02, -1.5, 0.12, -1.3, 0.22, -1.04],
  kampf: [-0.86, -0.8, -0.72, -1.05, -0.82, -1.4, -1.12, -1.74, -0.62, -1.62, -0.24, -1.44, 0.14, -1.16],
  kummer: [-1, -0.62, -1.1, -0.66, -1.24, -0.6, -1.36, -0.12, -1.6, -0.8, -1.08, -1.08, -0.4, -1.34],
};
function spitze(K) {
  const { M, t } = K, k = { froh: klemm(M.bogen), schreck: klemm(M.hoch * (1 - M.bogen)), kampf: klemm(M.lidT), kummer: klemm(-M.lidT * 1.25) }, z = K.ruhig ? 0 : Math.sin(t * 2.6) * 0.05 + Math.sin(t * 10) * (0.12 * k.froh + 0.1 * M.wirbel) + Math.sin(t * 17) * 0.02 * M.tropfen;
  const p = RUHIG.map((v, i) => { let q = v; for (const n in k) q += (SPITZEN[n][i] - v) * k[n]; const h = Math.max(0, -0.8 - (i % 2 ? v : RUHIG[i + 1])); return q + (i % 2 ? -Math.abs(z) * 0.3 : z * 2.2) * h; }), P = i => `${p[i].toFixed(3)} ${p[i + 1].toFixed(3)}`;
  const innen = `M-.9 -.46 Q${P(0)} ${P(2)} Q${P(4)} ${P(6)}`, aussen = `Q${P(8)} ${P(10)} Q${P(12)}`;
  return { ganz: new Path2D(`${innen} ${aussen} .56 -.84 Q-.2 -.56 -.9 -.46 Z`), kante: new Path2D(`${innen} ${aussen} .56 -.9`), innen: new Path2D(innen), licht: new Path2D(`M${P(10)} Q${P(12)} .3 -.98`) };
}
const BRAUE = { x: 0.31, y: -0.38, l: 0.22, h: 0.085, col: "#4a3a80" };

export default {
  form: FORM, wangen: "#c9bbff",
  mienen: { ruhe: { oben: 0.2, s: 0.7, schief: 0.45, bh: 0.1, bt: 0.2, w: 0.85 }, traurig: { w: 0.8 }, jubel: { w: 1.4 } },
  augen: { x: 0.3, y: 0.02, rx: 0.265, ry: 0.32 }, braue: BRAUE, mund: { y: 0.52, b: 0.26, h: 0.4, unten: 0.8 },
  umriss: () => [pf(KAPUZE)],
  bewegt(K) {
    const s = spitze(K), { c } = K;
    return { rand: [s.ganz], malen() {
      flaeche(c, s.ganz, K.C.hair);
      if (!K.klein) drin(c, s.ganz, () => { linie(c, s.innen, 0.3, SCHATTEN); c.translate(-0.02, 0.1); linie(c, s.licht, 0.07, HELL); });
      linie(c, s.kante, K.w * (K.klein ? 0.62 : 1));
    } };
  },
  hinten(K) { const { c } = K, F = pf(FORM); teil(K, pf(KAPUZE), K.C.hair, 1, 0.13, 0.28); linie(c, F, 0.24, TIEF); if (!K.klein) linie(c, pf(K.li < 0 ? "M-.86 .36 Q-.92 .02 -.87 -.26" : "M.99 .3 Q1 .02 .96 -.24"), 0.07, HELL); },
  vorn(K) { const { c } = K, F = pf(FORM); drin(c, F, () => flaeche(c, pf("M-.8 .1 Q-.62 -.52 .1 -.54 Q.82 -.52 1 .1 L1 -.9 L-.8 -.9 Z"), "#aeb0e2")); for (const s of [-1, 1]) if (!K.klein) flaeche(c, oval(0.15 + s * 0.3, 0.09, 0.32, 0.37), "rgba(110,90,175,.2)"); linie(c, F, K.w); },
  gesicht: {
    brauen(K) { // die Kapuze liegt über den Brauen und rutscht mit der Laune
      const { c, M, w } = K, tief = klemm(M.tropfen) * 0.5 + klemm(-M.lidT * 1.25) * 0.42 + klemm(M.kneif) * 0.3 - klemm(M.bogen) * 0.2;
      brauen(K, BRAUE);
      if (tief < 0.03) return;
      const y = -0.72 + tief * 1.25, saum = `M-.85 ${(y + 0.2).toFixed(3)} Q.1 ${(y - 0.12).toFixed(3)} 1.05 ${(y + 0.2).toFixed(3)}`, p = new Path2D(saum);
      flaeche(c, new Path2D(`${saum} C1.05 -.52 .68 -.9 .1 -.9 C-.48 -.9 -.85 -.52 -.85 ${(y + 0.2).toFixed(3)} Z`), K.C.hair); c.save(); c.translate(0, -0.06); linie(c, p, 0.06, HELL); c.restore(); linie(c, p, w);
    },
  },
  ueber(K) { // Zähnchen am hochgezogenen Mundwinkel
    const { c, M, w, gx } = K; if (K.klein || M.o > 0.2 || M.s < 0.3 || M.v > 0.3) return;
    c.save(); c.translate(gx + 0.1, 0.52 + 0.066 * M.s - 0.045 * M.schief); const p = pf("M-.07 0 L.07 -.02 L.02 .15 Z"); flaeche(c, p, "#fff"); linie(c, pf("M-.07 0 L.02 .15 L.07 -.02"), w * 0.7); c.restore();
  },
};
