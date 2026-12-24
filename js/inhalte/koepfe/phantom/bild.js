// Phantom: schelmischer Geist. Kapuze mit lebendiger Spitze und welligem Geistersaum, blasses Gesicht, ein Zähnchen. Bei Angst und
// Kummer rutscht die Kapuze bis an die Brauen, vor Schreck steht die Spitze zu Berge.
import { brauen, drin, flaeche, INK, kern, kopfLinie, mund, oval, shape, stuecke, svgPfad, TAU, teil, zunge } from "../../zeichnen.js";

const TIEF = "#2f2458", SCHATTEN = "#433669", HELL = "#9684cc", FORM = "M.1 -.72 C.6 -.72 .9 -.4 .9 .1 C.9 .6 .56 .9 .12 .9 C-.36 .9 -.7 .58 -.7 .1 C-.7 -.4 -.36 -.72 .1 -.72 Z";
const KAPUZE = "M-.98 .3 C-1.08 -.6 -.62 -1.04 .06 -1.04 C.72 -1.04 1.14 -.56 1.07 .26 C1.06 .42 1.12 .54 1.18 .64 Q1.02 .6 .95 .72 Q.84 .92 .68 .83 Q.5 .82 .42 .96 Q.28 1.13 .11 1.02 Q-.06 1.13 -.2 .96 Q-.3 .82 -.47 .83 Q-.64 .92 -.75 .73 Q-.84 .61 -1.1 .66 Q-1 .5 -.98 .3 Z";
const FALTEN = "M-.86 .3 Q-.84 .56 -.56 .76 Q-.66 .84 -.74 .7 Q-.94 .56 -.86 .3 Z M1 .3 Q1 .58 .76 .8 Q.86 .82 .93 .7 Q1.08 .54 1 .3 Z";
const klemm = v => Math.max(0, Math.min(1, v));
/** Kapuzenspitze: innere Kante, Spitze, äußere Kante als Punkte je Laune, dazwischen stetig gemischt */
const RUHIG = [-0.84, -0.8, -0.76, -1.02, -0.86, -1.27, -1.34, -1.12, -1.08, -1.66, -0.5, -1.52, 0.1, -1.4];
const SPITZEN = {
  froh: [-0.8, -0.8, -0.6, -1.08, -0.5, -1.4, -0.46, -1.86, -0.3, -1.52, 0.02, -1.32, 0.34, -1.12],
  schreck: [-0.74, -0.9, -0.44, -1.12, -0.46, -1.5, 0.06, -1.9, -0.02, -1.5, 0.12, -1.34, 0.36, -1.12],
  kampf: [-0.86, -0.8, -0.72, -1.05, -0.82, -1.4, -1.12, -1.74, -0.62, -1.62, -0.24, -1.46, 0.2, -1.26],
  kummer: [-1, -0.62, -1.1, -0.66, -1.24, -0.6, -1.36, -0.12, -1.6, -0.8, -1.08, -1.08, -0.2, -1.52],
  angst: [-0.86, -0.78, -0.86, -0.98, -1, -1.12, -1.22, -0.78, -1.44, -1.4, -0.86, -1.44, 0, -1.43],
  matt: [-0.92, -0.7, -0.98, -0.88, -1.1, -1.04, -1.62, -1.04, -1.28, -1.34, -0.72, -1.4, 0, -1.43],
  wirbel: [-0.9, -0.95, -0.44, -1.36, 0.16, -1.86, 1.06, -1.3, 0.62, -1.46, 0.46, -1.22, 0.5, -1.02],
};
const SAUM = "Q-.1 -.62 -.9 -.46";
/** Wie weit die Kapuze ins Gesicht rutscht */
const rutsch = M => klemm(M.tropfen) * 0.2 + klemm(-M.lidT * 1.25) * 0.26 + klemm(M.kneif) * 0.26 - klemm(M.bogen) * 0.2;
function spitze(K) {
  const { M, t } = K, k = { froh: klemm(M.bogen), schreck: klemm(M.hoch * (1 - M.bogen)), kampf: klemm(Math.max(M.lidT, M.kneif)), angst: klemm(M.tropfen), matt: klemm(M.atem), wirbel: klemm(M.wirbel), kummer: klemm(-M.lidT * 1.25) }, z = K.ruhig ? 0 : Math.sin(t * 2.6) * 0.05 + Math.sin(t * 10) * (0.12 * k.froh + 0.1 * M.wirbel) + Math.sin(t * 17) * 0.02 * M.tropfen;
  if (!K.spiel) k.froh *= 0.55;   // in Symbolen bleibt die Spitze im Bild
  const p = RUHIG.map((v, i) => { let q = v; for (const n in k) q += (SPITZEN[n][i] - v) * k[n]; const h = Math.max(0, -0.8 - (i % 2 ? v : RUHIG[i + 1])); return q + (i % 2 ? -Math.abs(z) * 0.3 : z * 2.2) * h; }), P = i => `${p[i].toFixed(3)} ${p[i + 1].toFixed(3)}`;
  const innen = `M-.9 -.46 Q${P(0)} ${P(2)} Q${P(4)} ${P(6)}`, aussen = `Q${P(8)} ${P(10)} Q${P(12)}`;
  return { ganz: new Path2D(`${innen} ${aussen} .72 -.818 ${SAUM}`), saum: svgPfad(`M.72 -.818 ${SAUM}`), kante: new Path2D(`${innen} ${aussen} .72 -.818`), innen: new Path2D(innen), licht: new Path2D(`M${P(10)} Q${P(12)} .2 -1.1`) };
}
const MUND = { y: 0.52, b: 0.26, h: 0.4, unten: 0.8 }, BRAUE = { x: 0.31, y: -0.38, l: 0.22, h: 0.085, col: "#4a3a80" };

export default {
  kopf: {
    form: FORM, wangen: "#c9bbff",
    mienen: { ruhe: { oben: 0.2, s: 0.7, schief: 0.45, bh: 0.1, bt: 0.2, w: 0.85 }, traurig: { w: 0.8 }, jubel: { w: 1.4 } },
    augen: { x: 0.3, y: 0.02, rx: 0.265, ry: 0.32 }, braue: BRAUE, mund: MUND,
    umriss: () => [svgPfad(KAPUZE)],
    orte: { kopf: [1, -0.6, -0.4], atem: [1.42, 0.42] },
    bewegt(K) {
      const s = spitze(K), { c } = K;
      return { rand: [s.ganz], malen() {
        flaeche(c, s.ganz, K.C.hair);
        if (!K.klein) drin(c, s.ganz, () => { kopfLinie(c, s.innen, 0.3, SCHATTEN); c.translate(-0.02, 0.1); kopfLinie(c, s.licht, 0.07, HELL); });
        if (!K.klein && rutsch(K.M) < 0.03) kopfLinie(c, s.saum, 0.05, TIEF); kopfLinie(c, s.kante, K.w * (K.klein ? 0.62 : 1));
      } };
    },
    hinten(K) { const { c } = K, F = svgPfad(FORM); teil(K, svgPfad(KAPUZE), K.C.hair, 1, 0.13, 0.28); if (!K.klein) flaeche(c, svgPfad(FALTEN), SCHATTEN); kopfLinie(c, F, 0.24, TIEF); if (!K.klein) kopfLinie(c, svgPfad(K.li < 0 ? "M-.86 .36 Q-.92 .02 -.87 -.26" : "M.99 .3 Q1 .02 .96 -.24"), 0.07, HELL); },
    vorn(K) { const { c } = K, F = svgPfad(FORM); drin(c, F, () => flaeche(c, svgPfad("M-.8 .1 Q-.62 -.52 .1 -.54 Q.82 -.52 1 .1 L1 -.9 L-.8 -.9 Z"), "#aeb0e2")); for (const s of [-1, 1]) if (!K.klein) flaeche(c, oval(0.15 + s * 0.3, 0.09, 0.32, 0.37), "rgba(110,90,175,.2)"); kopfLinie(c, F, K.w); },
    gesicht: {
      mund(K) { mund({ ...K, fein: false }, K.gx, MUND.y, MUND); },   // ohne Zahnlinien, damit der Eckzahn für sich steht
      brauen(K) { // die Kapuze liegt über den Brauen und rutscht mit der Laune
        const { c, M, w } = K, tief = rutsch(M);
        if (tief < 0.03) { brauen(K, BRAUE); return; }
        const y = -0.72 + tief * 1.25, saum = `M-.85 ${(y + 0.2).toFixed(3)} Q.1 ${(y - 0.12).toFixed(3)} 1.05 ${(y + 0.2).toFixed(3)}`, p = new Path2D(saum);
        flaeche(c, new Path2D(`${saum} C1.05 -.52 .68 -.9 .1 -.9 C-.48 -.9 -.85 -.52 -.85 ${(y + 0.2).toFixed(3)} Z`), K.C.hair);
        if (!K.klein) { kopfLinie(c, new Path2D(`M-.62 -.62 Q-.5 -.5 -.52 ${(y + 0.02).toFixed(3)} M.7 -.7 Q.62 -.6 .66 ${(y + 0.02).toFixed(3)}`), 0.07, SCHATTEN); kopfLinie(c, new Path2D(`M-.3 -.68 Q.1 ${(y - 0.1).toFixed(3)} .52 -.72`), 0.05, SCHATTEN); }
        c.save(); c.translate(0, -0.06); kopfLinie(c, p, 0.06, HELL); c.restore(); kopfLinie(c, p, w);
        brauen(K, BRAUE);   // sie schieben den Stoff vor sich her und bleiben sichtbar
      },
    },
    ueber(K) { // spitzes Zähnchen an der Oberlippe, auch im offenen Mund
      const { c, M, w, gx } = K; if (K.klein || M.v > 0.3 || (M.s < 0.3 && M.o < 0.3)) return;
      const u = 0.46, b = 0.26 * M.w, l = 0.95 + 0.6 * klemm(M.z) + 0.55 * klemm(M.o - 0.3);
      c.save(); c.translate(gx + u * b, 0.52 - M.hoch * 0.1 + b * (M.s * (0.3 - 0.52 * u * u) - u * M.schief * 0.42)); c.scale(l, l);
      flaeche(c, svgPfad("M-.075 0 L.075 -.01 L.02 .16 Z"), "#fff"); kopfLinie(c, svgPfad("M-.075 0 L.02 .16 L.075 -.01"), w * 0.7 / l); c.restore();
    },
  },
  // Geisterball: Schleier, kleine Geister bleiben zurück; verschwindet mit dem Ball
  spur(c, o) {
    c.globalAlpha = o.a * 0.75; if (zunge(c, o.B, o.r * 1.5, 0.6, 0.2, 5, o.t)) { c.fillStyle = "#c8b6ff"; c.fill(); } c.globalAlpha = 1;
    stuecke(c, o.B, 7, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 50, y = p.y - k * 60, s = 20; shape(c, q => { q.arc(x, y, s, Math.PI, 0); q.lineTo(x + s, y + s * 1.3); for (let j = 3; j >= -3; j--) q.lineTo(x + j * s / 3, y + s * (j % 2 ? 0.95 : 1.4)); q.closePath(); }, "#efe9ff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x - 5, y, 2.6, 0, TAU); c.arc(x + 5, y, 2.6, 0, TAU); c.fill(); });
    kern(c, o, "#efe9ff", 1.35);
  },
};
