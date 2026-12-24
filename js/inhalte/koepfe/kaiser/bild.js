// King: gutmütiger König. Goldene Krone mit rotem Samt, weiße Lockenrollen, gezwirbelter Schnurrbart. Die Krone sitzt locker: sie hüpft
// beim Tor, fliegt vor Schreck hoch und rutscht bei Kummer in die Stirn; die Bartspitzen zeigen die Laune.
import { drillinge, flaeche, flamme, gedreht, glanz, INK, kern, KOPFRUND, kopfLinie, nebenbaelle, oval, poly, shape, stuecke, svgPfad, teil } from "../../zeichnen.js";

const WEISS = "#f4efe2", TIEF = "#b3a995", GOLD = "#ffc928", SAMT = "#dc2f55";
// Perücke: je Seite eine Lockenrolle, rechts gemessen und um den Aufhänger oben gedreht
const ROLLE = "M-.18 .16 A.26 .26 0 1 1 .23 .08 A.26 .26 0 0 1 .28 .52 A.25 .25 0 0 1 .18 .9 A.22 .22 0 0 1 -.21 1.19 Z", AUFHAENGER = [1.04, -0.29];
const KRINGEL = "M-.11 .01 A.16 .16 0 1 1 .15 -.01 A.09 .09 0 0 1 .02 -.04 M-.01 .39 A.16 .16 0 1 1 .25 .37 A.09 .09 0 0 1 .12 .34 M-.04 .75 A.15 .15 0 1 1 .21 .72 A.09 .09 0 0 1 .08 .7 M-.13 1.06 A.13 .13 0 1 1 .09 1.04 A.07 .07 0 0 1 -.02 1.01";
const KRONE = "M-.68 .2 L-.86 -.44 Q-.62 -.3 -.42 -.1 Q-.16 -.32 0 -.62 Q.16 -.32 .42 -.1 Q.62 -.3 .86 -.44 L.68 .2 Q0 .4 -.68 .2 Z", KISSEN = "M-.66 .1 Q-.78 -.36 -.36 -.42 Q0 -.52 .36 -.42 Q.78 -.36 .66 .1 Z";
const SEITE = "M.86 -.44 L.68 .2 Q.56 .26 .4 .28 Q.6 .02 .66 -.27 Q.78 -.34 .86 -.44 Z", SEITE_LINKS = "M-.86 -.44 L-.68 .2 Q-.56 .26 -.4 .28 Q-.6 .02 -.66 -.27 Q-.78 -.34 -.86 -.44 Z";
const STEINE = [[-0.4, 0.13, "#ff3d6e"], [0, 0.17, "#22d3ee"], [0.4, 0.13, "#3ddc84"]], KUGELN = [[-0.86, -0.46], [0, -0.64], [0.86, -0.46]];
const BART = "M-.02 -.1 Q.2 -.2 .42 -.04 Q.58 .06 .66 -.06 Q.7 -.16 .6 -.15 Q.52 -.18 .58 -.27 Q.7 -.36 .8 -.24 Q.9 -.06 .74 .12 Q.58 .26 .34 .17 Q.14 .1 -.02 .08 Z";
const FASSUNG = STEINE.map(([u, v]) => `M${u - 0.095} ${v} a.095 .085 0 1 1 .19 0 a.095 .085 0 1 1 -.19 0 Z`).join(" "), blitzer = d => STEINE.map(([u, v]) => `M${u + d - 0.028} ${v - 0.03} a.028 .022 0 1 1 .056 0 a.028 .022 0 1 1 -.056 0 Z`).join(" "), BLITZER = blitzer(-0.03), BLITZER_RECHTS = blitzer(0.03);
const KRONE_KLEIN = "M-.7 .24 L-.88 -.56 L-.4 -.2 L0 -.7 L.4 -.2 L.88 -.56 L.7 .24 Q0 .4 -.7 .24 Z";
const KNOEPFE = KUGELN.map(([u, v]) => `M${u - 0.095} ${v} a.095 .095 0 1 1 .19 0 a.095 .095 0 1 1 -.19 0 Z`).join(" "), RAND = `${KRONE} ${KISSEN} ${KNOEPFE}`;
/** Lage der Krone: Höhe, Neigung */
function sitz(K) {
  const { M } = K, t = K.ruhig ? 0 : K.t, huepf = K.ruhig ? 0.5 : Math.abs(Math.sin(t * 6));
  return [-0.8 - M.striche * 0.2 - Math.max(0, M.hoch - 1) * 0.3 - M.bogen * huepf * 0.16 + M.traene * 0.1 + M.kneif * 0.05,
    -0.09 + M.bogen * Math.sin(t * 6) * 0.09 + M.traene * 0.22 + M.wirbel * (0.28 + Math.sin(t * 4) * 0.08) + M.v * (1 - M.wirbel) * Math.sin(t * 16) * 0.03 + M.striche * -0.1 + M.z * 0.07];
}

/** Schwung der Perücke auf Seite s (+ = nach außen) */
function schwung(K, s) {
  const { M } = K, t = K.ruhig ? 0 : K.t;
  return Math.sin(t * 2.2) * 0.02 * s + M.bogen * (0.1 + Math.sin(t * 11 + s * 0.5) * 0.15) + M.striche * (0.26 + Math.sin(t * 15) * 0.03) + M.z * 0.08 - M.traene * 0.05 + M.wirbel * Math.sin(t * 4) * 0.12 * s;
}

export default {
  kopf: {
    form: KOPFRUND, wangen: "#f08c74",
    mienen: { ruhe: { oben: 0.08, s: 0.75, o: 0.2, bh: 0.2, ba: 0.6, bt: 0 }, jubel: { o: 0.95, w: 1.4 }, gespannt: { o: 0.42 }, kampf: { o: 0.55 }, anstrengung: { o: 0.5 } },
    augen: { x: 0.29, y: -0.03, rx: 0.26, ry: 0.285 }, braue: { x: 0.32, y: -0.38, l: 0.28, h: 0.135, col: WEISS }, mund: { y: 0.65, b: 0.26, h: 0.32, unten: 0.88 },
    orte: { kopf: [1.14, -0.58, -0.45], hoch: [1.28, -0.66, 0.15], tropfen: [-0.68, -0.06], atem: [1.08, 0.6], striche: [1.5, 1.32] },
    vorn(K) {
      teil(K, svgPfad("M-.95 -.02 Q-1.02 -.98 0 -.98 Q1.02 -.98 .95 -.06 Q.86 -.44 .66 -.5 Q.4 -.7 .08 -.6 Q-.3 -.72 -.58 -.5 Q-.86 -.4 -.95 -.02 Z"), WEISS, 1, 0.08, 0.2);
    },
    bewegt(K) {
      const { c } = K, fein = K.klein ? K.w * 0.62 : K.w, [y, a] = sitz(K), lage = new DOMMatrix().translate(0.03, y).rotate(a * 180 / Math.PI), rand = new Path2D(); rand.addPath(svgPfad(K.klein ? KRONE_KLEIN : RAND), lage);
      // jede Rolle ein eigener Pfad: ein gemeinsamer wäre beim Nachziehen viel teurer
      const rollen = [-1, 1].map(s => { const m = new DOMMatrix().scale(s, 1).translate(...AUFHAENGER).rotate(-schwung(K, s) * 180 / Math.PI), p = new Path2D(), kringel = new Path2D(); p.addPath(svgPfad(ROLLE), m); kringel.addPath(svgPfad(KRINGEL), m); return [p, kringel]; });
      return { rand: [...rollen.map(r => r[0]), rand], malen() {
        for (const [p, kringel] of rollen) { flaeche(c, p, WEISS); if (!K.klein) kopfLinie(c, kringel, 0.05, TIEF); kopfLinie(c, p, fein); }
        if (K.klein) { flaeche(c, rand, GOLD); kopfLinie(c, rand, fein); return; }
        c.save(); c.translate(0.03, y); c.rotate(a);
        flaeche(c, svgPfad(KISSEN), SAMT); kopfLinie(c, svgPfad(KISSEN), fein); flaeche(c, svgPfad(KRONE), GOLD); flaeche(c, svgPfad(K.li < 0 ? SEITE : SEITE_LINKS), "#d99300"); kopfLinie(c, svgPfad(KRONE), fein);
        kopfLinie(c, svgPfad("M-.71 .02 Q0 .22 .71 .02"), 0.045, "#b87400"); kopfLinie(c, svgPfad(K.li < 0 ? "M-.72 -.24 L-.64 -.02 M-.02 -.42 Q-.12 -.2 -.26 -.06" : "M.72 -.24 L.64 -.02 M.02 -.42 Q.12 -.2 .26 -.06"), 0.05, "#fff3a8");
        flaeche(c, svgPfad(KNOEPFE), "#fff0a0"); kopfLinie(c, svgPfad(KNOEPFE), fein * 0.85);
        for (const [u, v, col] of STEINE) flaeche(c, oval(u, v, 0.095, 0.085), col);
        kopfLinie(c, svgPfad(FASSUNG), fein * 0.75); flaeche(c, svgPfad(K.li < 0 ? BLITZER : BLITZER_RECHTS), "rgba(255,255,255,.9)");
        c.restore();
      } };
    },
    ueber(K) { // Schnurrbart: Spitzen hoch bei Freude, hängend bei Kummer
      const { c, M, gx } = K, hoch = M.o * 0.09, laune = Math.max(-1, Math.min(1, M.s)), kipp = 0.2 - 0.26 * laune - M.o * 0.08 + (K.ruhig ? 0 : Math.sin(K.t * 10) * 0.04 * M.bogen);
      for (const s of [-1, 1]) { c.save(); c.translate(gx + s * M.o * 0.02, 0.49 - hoch); c.scale(s * 0.86, 0.86); c.rotate(kipp); if (K.klein) kopfLinie(c, svgPfad(BART), K.w * 0.9); flaeche(c, svgPfad(BART), WEISS); if (!K.klein) { kopfLinie(c, svgPfad(BART), K.w * 0.9); kopfLinie(c, svgPfad("M.14 -.02 Q.32 .02 .46 .1"), 0.04, TIEF); } c.restore(); }
      const n = oval(gx + 0.04, 0.35 - hoch * 0.6, 0.135, 0.105); flaeche(c, n, "#f0a184"); kopfLinie(c, n, K.w * (K.klein ? 0.5 : 0.8)); if (!K.klein) glanz(c, gx + 0.04 + K.li * 0.05, 0.31 - hoch * 0.6, 0.04, 0.028);
    },
  },
  // Dreifach: drei goldene Bänder mit Kronen, alle gleich
  spur(c, o) {
    if (!o.an) return;
    for (const B of drillinge(o)) {
      flamme(c, B, o.r, [["#ffc81f", 1, 0.95], ["#fff6c0", 0.45, 0.75]], o.t, 0, 0);
      stuecke(c, B, 9, (p, k) => gedreht(c, p.x, p.y - 6, (p.id % 2 ? 0.3 : -0.3) + k, () => shape(c, poly([[-20, 14], [-23, -12], [-9, 0], [0, -19], [9, 0], [23, -12], [20, 14]]), "#ffe14d", INK, 4)));
      if (B[0]) kern(c, { ...o, x: B[0].x, y: B[0].y }, "#fff6c0");
    }
  },
  // Die beiden anderen Bälle: wie der echte
  dazu(c, b, t, o) { nebenbaelle(c, b, o); },
};
