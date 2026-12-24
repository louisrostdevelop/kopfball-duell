// Yuki: kühle Taktikerin. Dunkelblauer Glockenbob mit Stern-Spange und einer Haarantenne, die alles verrät: Sie steht vor Schreck,
// reckt sich gespannt zum Ball, knickt bei Kummer ein, kringelt sich benommen und wird beim Super zum Eiszapfen. Die Seitensträhnen schwingen mit.
import { brauen, drin, flaeche, gedreht, glanz, INK, kern, KOPFRUND, kopfLinie, misch, poly, shape, stuecke, svgPfad, teil, zunge } from "../../zeichnen.js";

const HAAR = "#2b3f80", TIEF = "#1d2b5a", GLANZ = "#7390e6", SAUM = "#5670c4", EIS = "#7fe3ff";
const GLOCKE = "M-1.06 .4 L-1.06 -.3 L1.06 -.3 L1.06 .4 Q.96 .74 .6 .7 L-.6 .7 Q-.96 .74 -1.06 .4 Z";
const PONY = "M-1.1 .06 C-1.2 -.78 -.66 -1.23 .04 -1.23 C.72 -1.23 1.2 -.78 1.1 .06 Q1.02 -.24 .84 -.38 Q.72 -.29 .61 -.29 Q.5 -.33 .44 -.44 Q.3 -.27 .16 -.29 Q.04 -.33 -.01 -.44 Q-.16 -.27 -.3 -.29 Q-.41 -.33 -.47 -.42 Q-.6 -.27 -.75 -.28 Q-.98 -.24 -1.1 .06 Z";
const LOCKE = "M-.02 -.16 C-.2 .06 -.22 .46 -.17 .68 Q-.09 .98 .22 1.02 Q.11 .86 .11 .68 Q.02 .76 -.03 .74 Q.16 .42 .2 .06 L.16 -.16 Z";
const BRAUE = { x: 0.33, y: -0.42, l: 0.24, h: 0.08, col: "#0d1536", kante: SAUM };
const NEBEN = "M-2 -2 H2 V2 H-2 Z " + PONY;   // alles außer der Kappe: Strähnen und Antenne kommen darunter hervor
const STERN = "M0 -1 L.306 -.42 L.95 -.31 L.495 .16 L.59 .81 L0 .52 L-.59 .81 L-.495 .16 L-.95 -.31 L-.306 -.42 Z";
const REIF = "M-1.6 .5 L-1.24 .58 L-1.1 .46 L-.94 .6 L-.5 .5 V1.2 H-1.6 Z M1.6 .5 L1.24 .58 L1.1 .46 L.94 .6 L.5 .5 V1.2 H1.6 Z";
const zu = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const kampfVon = M => zu(M.z, 0.2, 0.9) * (1 - M.kneif), schreckVon = M => Math.max(M.striche, zu(-M.s * M.o, 0.5, 1));

/** Mehrere Umrisse als ein Pfad: ein Zug statt vieler */
const zusammen = (...p) => { const q = new Path2D(); for (const x of p) q.addPath(x); return q; };
/** Strähne ab (x, y): Mittellinie mit Startwinkel a0 (0 = oben, + nach vorn) und Krümmung, zur Spitze hin dünner */
function straehne(x, y, a0, bogen, lang, breit, welle = () => 0) {
  const n = 22, L = [], R = [], mitte = new Path2D();
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + bogen * u * u + welle(u), b = breit * Math.pow(1 - u, 0.6);
    L.push([x - Math.cos(a) * b, y - Math.sin(a) * b]); R.unshift([x + Math.cos(a) * b, y + Math.sin(a) * b]);
    if (i > 2 && i < 13) mitte.lineTo(x - Math.cos(a) * b * 0.25, y - Math.sin(a) * b * 0.25);
    x += Math.sin(a) * lang / n; y -= Math.cos(a) * lang / n;
  }
  const p = new Path2D(); for (const q of [...L, ...R]) p.lineTo(...q); p.closePath(); return { p, mitte };
}
/** Haarantenne: eine große Strähne und eine kleine davor, die immer etwas nach vorn absteht */
function antenne(K) {
  const { M } = K, gespannt = zu(M.pup, 1, 1.14), kampf = kampfVon(M), schreck = schreckVon(M), t = K.ruhig ? 0 : K.t;
  const a0 = -0.75 + 0.35 * M.bogen + 0.15 * schreck + 0.2 * kampf + 1.35 * M.traene + 0.35 * M.tropfen - 0.5 * M.kneif + 0.6 * M.wirbel + 0.75 * gespannt - 0.35 * M.atem + Math.sin(t * 4.2) * (0.06 + 0.1 * M.bogen);
  const bogen = 3.3 + 1.2 * M.bogen - 1.2 * schreck - 1.2 * kampf - 0.9 * M.traene - 1.1 * M.tropfen - 2.6 * M.kneif + 4.2 * M.wirbel - 1.5 * gespannt + 2.4 * M.atem + Math.sin(t * 4.2 - 0.9) * (0.3 + 0.5 * M.bogen);
  const lang = (K.uhr ? 0.8 : K.klein ? 0.44 : 0.68) + 0.08 * M.bogen + 0.12 * schreck + 0.12 * kampf - 0.05 * M.traene + 0.6 * M.wirbel + 0.15 * M.atem;
  const gross = straehne(-0.03, -1.12, a0, bogen, lang, 0.2 * (1 - 0.35 * M.wirbel), u => 0.55 * M.tropfen * Math.sin(u * 11 + t * 9));
  const klein = straehne(0.2, -1.1, 0.75 - 0.3 * schreck - 0.25 * kampf + 0.6 * M.traene - 1.2 * M.kneif + Math.sin(t * 4.2 + 1) * (0.05 + 0.1 * M.bogen), 0.9, lang * (0.55 + 0.08 * (schreck + kampf)), 0.13);
  return { p: zusammen(klein.p, gross.p), gross, klein, kampf };
}
function locken(K) {
  const { M } = K, weit = 0.05 + 0.34 * schreckVon(M) + 0.14 * M.bogen + 0.1 * kampfVon(M) - 0.07 * M.traene;
  const alle = new Path2D();
  for (const s of [-1, 1]) {
    const w = weit + (K.ruhig ? 0 : Math.sin(K.t * 4.2 + s) * (0.035 + 0.09 * M.bogen + 0.05 * M.wirbel)), q = Math.cos(w), z = Math.sin(w);
    alle.addPath(svgPfad(LOCKE), { a: s * q, b: -z, c: s * z, d: q, e: s, f: -0.1 });
  }
  return alle;
}

export default {
  kopf: {
    orte: { kopf: [1.1, -0.78, -0.45], hoch: [1.36, -0.72, 0.2] },
    form: KOPFRUND, wangen: "#ff9fb0",
    mienen: { ruhe: { s: 0.55, w: 0.75, oben: 0.05, bh: 0.2, bt: 0 }, jubel: { w: 1.4 }, kampf: { s: 0.55, w: 1.2, schief: 0.4 } },
    augen: { x: 0.3, y: 0.06, rx: 0.29, ry: 0.35 }, braue: BRAUE, mund: { y: 0.6, b: 0.25, h: 0.38 },
    umriss: () => [svgPfad(GLOCKE), svgPfad(PONY)],
    hinten(K) { teil(K, svgPfad(GLOCKE), TIEF, 1, 0.14, 0.36); },
    vorn(K) {
      const { c } = K, p = svgPfad(PONY), links = K.li < 0; teil(K, p, HAAR, 1, 0.16, 0.34); if (K.klein) return;
      drin(c, p, () => { kopfLinie(c, svgPfad(links ? "M-.82 -.6 Q-.56 -.98 -.06 -1.04 M.12 -1.04 L.2 -1.03" : "M.34 -1 Q-.16 -1.08 -.54 -.86 M.5 -.94 L.44 -.97"), 0.085, GLANZ); kopfLinie(c, svgPfad("M-.46 -.42 L-.4 -.6 M-.01 -.44 L.02 -.64 M.44 -.44 L.4 -.6"), 0.05, "#16214a"); });
    },
    bewegt(K) {
      const { c, M } = K, A = antenne(K), LO = locken(K);
      return { rand: [zusammen(A.p, LO)], malen() {
        c.save(); c.clip(svgPfad(NEBEN), "evenodd");
        for (const { p, mitte } of [A.klein, A.gross]) { teil(K, p, misch(HAAR, EIS, A.kampf * 0.9), 0.9, 0.05, 0.3, 0); if (!K.klein) kopfLinie(c, mitte, 0.045, misch(GLANZ, "#ffffff", A.kampf)); } teil(K, LO, HAAR, 1, 0.09, 0.34);
        if (A.kampf > 0.02 && !K.klein) { c.save(); c.globalAlpha *= A.kampf; drin(c, LO, () => flaeche(c, svgPfad(REIF), EIS)); c.restore(); kopfLinie(c, LO, K.w); }
        c.restore(); kopfLinie(c, svgPfad(PONY), K.w * (K.klein ? 0.62 : 1));
        // Stern-Spange: dreht sich vor Freude, hängt bei Kummer und hüpft vor Schreck nach innen hoch (die Hände greifen daneben)
        const g = 0.25 + 0.05 * M.bogen + 0.04 * A.kampf, rot = 0.2 + 0.7 * M.traene + (K.ruhig ? 0 : Math.sin(K.t * 5) * (0.06 + 0.5 * M.bogen + 0.4 * M.wirbel)), S = svgPfad(STERN);
        c.save(); const s = schreckVon(M); c.translate(0.63 - 0.27 * s, -0.66 + 0.06 * M.traene - 0.16 * s); c.rotate(rot); c.scale(g, g);
        kopfLinie(c, S, K.w * 2.1 / g); flaeche(c, S, EIS); kopfLinie(c, S, 0.12, EIS);
        if (!K.klein) { flaeche(c, svgPfad("M0 -1 L.306 -.42 L.95 -.31 L0 0 Z M0 0 L.59 .81 L0 .52 Z"), "#4fb8e8"); glanz(c, -0.24, -0.16, 0.2, 0.15, -0.5, 0.95); }
        c.restore();
      } };
    },
    // schmale Brauen mit ruhigem Saum: auf dem dunklen Pony trägt die volle Kontur zu dick auf
    gesicht: { brauen(K) { brauen({ ...K, w: K.w * 0.62 }, BRAUE); } },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M-.05 .4 Q.03 .45 .1 .39"), w * 0.75); c.restore(); },
  },
  // Eis: Bahn gefriert zu Kristallen
  spur(c, o) {
    if (zunge(c, o.B, o.r * 1.4, 0.75, 0.3, 0)) { c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#4fc3f0"; c.fill(); } if (zunge(c, o.B, o.r * 0.9, 0.6, 0.3, 0)) { c.fillStyle = "#e9fbff"; c.fill(); }
    stuecke(c, o.B, 3, (p, k, z) => gedreht(c, p.x, p.y, Math.atan2(p.ny, p.nx) + (p.id % 2 ? 0.55 : 2.6) * o.dir + (z - 0.5) * 0.5, () => { const L = (34 + z * 20) * Math.min(1, k * 6 + 0.3); shape(c, poly([[0, -L], [11, -L * 0.3], [8, L * 0.6], [-8, L * 0.6], [-11, -L * 0.3]]), "#7fe3ff", INK, 4); c.fillStyle = "#e9fbff"; c.beginPath(); poly([[0, -L * 0.8], [3, -L * 0.2], [1, L * 0.5], [-5, L * 0.4], [-5, -L * 0.25]])(c); c.fill(); }));
    kern(c, o, "#dff8ff", 1.3);
  },
};
