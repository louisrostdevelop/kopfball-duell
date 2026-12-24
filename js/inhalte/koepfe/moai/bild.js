// Stonehead: uralter Steinkopf. Durchgehende Steinbraue, lange kantige Nase, schmaler gerader Mund, kleine Augen in dunklen Höhlen.
// Der Witz: er verzieht keine Miene, bis etwas Großes passiert. Dann bewegt sich der Stein und bröselt. Seine Gefühle verrät die
// Blüte im Moos: Sie geht auf, dreht sich beim Tor, schließt sich vor Angst zur Knospe und lässt nach dem Gegentor den Kopf hängen.
import { ballScheibe, clamp, drin, flaeche, G, gedreht, INK, kern, kopfAuge, kopfLinie, oval, poly, shade, shape, stuecke, svgPfad, TAU, teil, warnkreis, wolke } from "../../zeichnen.js";

const FORM = "M-.72 -.68 L-.4 -.9 L.04 -.97 L.46 -.89 L.75 -.64 L.86 -.24 L.86 .16 L.95 .7 L.82 .98 L-.8 .98 L-.94 .7 L-.86 .14 L-.86 -.26 Z";
const LICHT = "#e9efe2", GLUT = "#ffb648", NASE = "#9a9c95", STEIN2 = "#7f827a";
const BROCKEN = "M-.12 -.03 L-.02 -.13 L.11 -.07 L.12 .07 L-.03 .12 Z";
const KNOSPE = "M0 .1 Q-.2 0 -.11 -.16 Q-.04 -.2 0 -.3 Q.04 -.2 .11 -.16 Q.2 0 0 .1 Z", KELCH = "M0 .14 Q-.2 .12 -.24 -.1 Q-.1 -.06 0 .02 Q.1 -.06 .24 -.1 Q.2 .12 0 .14 Z";
const OHR = s => svgPfad(s < 0 ? "M-.8 -.34 L-1.02 -.3 L-1.08 .1 L-1.04 .46 L-.9 .52 L-.8 .4 Z" : "M.8 -.34 L1 -.3 L1.05 .1 L1.02 .44 L.9 .5 L.8 .4 Z");

/** Eigene Lage aus der Miene: bluete 0 zu, 1 offen, mehr: strahlt; welk: hängt herab, dreh: dreht sich, glut: Augen glimmen */
function lage(M) {
  const traurig = clamp(-M.lidT / 0.6, 0, 1), pfosten = clamp(-M.s * M.o * 1.2 - 0.2, 0, 1);
  return {
    bluete: clamp(1 + M.bogen * 0.4 + M.atem * 0.2 - M.tropfen * 0.8 - traurig * 0.2 - pfosten * 0.25 - M.striche * 0.85 - M.kneif * 0.3, 0.1, 1.45),
    welk: clamp(M.tropfen * 0.25 + traurig + pfosten * 0.6 + M.wirbel * 0.7 - M.striche * 0.2, -0.2, 1.1), dreh: M.bogen, glut: clamp((M.lidT - 0.1) / 0.6, 0, 1),
  };
}

export default {
  kopf: {
    form: FORM, wangen: false, augen: { x: 0.35, y: -0.04, rx: 0.17, ry: 0.16 },
    mienen: {
      ruhe: { oben: 0.14, bt: 0, bh: 0, s: 0, w: 1.05 },
      gespannt: { auge: 1.22, ba: 1.3, bh: 0.1, bt: 0, s: 0.75, o: 0 },
      angst: { auge: 1.2, pup: 0.6, bh: 0.75, bt: -0.7, s: -0.9, w: 0.7, v: 0 },
      jubel: { o: 0.7, w: 1.25, bh: 0.9 },
      traurig: { bt: -0.9, traene: 0 },
      pfosten: { bh: 1.2, o: 0.95 },
      kampf: { w: 1.25, bt: 0.9, o: 0.4 },
      schreck: { bh: 1.3 },
      anstrengung: { bt: 0.9, o: 0.36, w: 1.1 },
      benommen: { w: 1.25 },
    },
    umriss: () => [OHR(-1), OHR(1)],
    hinten(K) { for (const s of [-1, 1]) { teil(K, OHR(s), STEIN2, 1, 0.07); if (!K.klein) kopfLinie(K.c, svgPfad(s < 0 ? "M-.96 -.14 L-.99 .28" : "M.94 -.14 L.97 .26"), K.w * 0.7, "#4f524c"); } },
    bewegt(K) { // Blüte im Moos
      const { c, w } = K, zeit = K.ruhig ? 0 : K.t, { bluete, welk, dreh } = lage(K.M), eng = Math.min(1, bluete);
      const wo = new DOMMatrix().translate(-0.5 - welk * 0.12, -0.88 + Math.max(0, welk) * 0.1).scale(0.95).rotate((-welk * 0.9 + Math.sin(zeit * 2) * 0.12) * 57.3), rand = new Path2D(), zu = bluete < 0.6; rand.addPath(zu ? svgPfad(KNOSPE) : oval(0, 0, 0.17), wo);
      return { rand: [rand], malen() {
        c.save(); c.transform(wo.a, wo.b, wo.c, wo.d, wo.e, wo.f);
        const gruen = svgPfad("M0 0 Q.02 .1 .1 .18"); kopfLinie(c, gruen, w * 1.7); kopfLinie(c, gruen, w * 0.7, "#6cc04a");
        if (zu) {
          kopfLinie(c, svgPfad(KNOSPE), w * 1.6); kopfLinie(c, svgPfad(KELCH), w * 1.6); flaeche(c, svgPfad(KNOSPE), "#ff9ac2"); if (!K.klein) kopfLinie(c, svgPfad("M-.03 -.16 Q.06 -.06 .01 .04"), 0.035, "#d6568c"); flaeche(c, svgPfad(KELCH), "#6cc04a"); c.restore(); return;
        }
        c.scale(0.55 + 0.45 * bluete, 0.8 + 0.2 * bluete); c.rotate(dreh * (zeit * 3 % TAU));
        const b = new Path2D(), l = 0.045 + 0.06 * eng; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 0.3; b.moveTo(Math.cos(a) * l + 0.088, Math.sin(a) * l); b.arc(Math.cos(a) * l, Math.sin(a) * l, 0.088, 0, TAU); }
        kopfLinie(c, b, w * 1.4); flaeche(c, b, "#ff9ac2"); if (eng > 0.5) flaeche(c, oval(0, 0, 0.066), "#ffe14d"); c.restore();
      } };
    },
    vorn(K) {
      const { c, w } = K, g = K.C.skin;
      drin(c, svgPfad(FORM), () => { // gemeißelte Flächen
        flaeche(c, svgPfad("M-.72 -.68 L-.4 -.9 L.04 -.97 L.46 -.89 L.75 -.64 L.86 -.3 L.62 -.66 L.2 -.76 L-.36 -.72 L-.86 -.3 Z"), shade(g, 0.2));
        flaeche(c, svgPfad(K.li < 0 ? "M.5 .62 L.95 .66 L.82 .98 L.34 .98 Z" : "M-.46 .6 L-.92 .68 L-.76 .98 L-.3 .98 Z"), shade(g, -0.34));
        flaeche(c, svgPfad("M-.42 .54 L-.12 .5 L.5 .5 L.78 .6 L.7 .9 L-.32 .93 L-.5 .74 Z"), shade(g, 0.17)); // hellere Mundplatte, davor liest sich der Mund auch klein
        if (!K.klein) { kopfLinie(c, svgPfad("M-.72 .16 L-.58 .3 L-.66 .48 L-.54 .6"), w * 0.65, shade(g, -0.5)); for (const [x, y, a, b] of [[0.7, 0.3, 0.07, 0.05], [-0.3, 0.86, 0.08, 0.045], [0.62, -0.76, 0.07, 0.04]]) flaeche(c, oval(x, y, a, b), shade(g, -0.24)); }
      });
      kopfLinie(c, svgPfad(FORM), w);
      for (const s of [-1, 1]) flaeche(c, svgPfad(s < 0 ? "M-.52 -.3 L.02 -.3 L-.02 .1 L-.16 .2 L-.46 .12 Z" : "M.3 -.3 L.8 -.3 L.76 .12 L.5 .2 L.34 .1 Z"), "#3c4147");
      // Moos
      teil(K, svgPfad("M-.84 -.42 Q-.92 -.72 -.6 -.86 Q-.3 -1.06 .12 -1.02 Q.16 -.86 .02 -.86 Q-.06 -.72 -.2 -.8 Q-.28 -.64 -.42 -.72 Q-.5 -.52 -.62 -.58 Q-.72 -.36 -.84 -.42 Z"), "#6cc04a", 0.85, 0.07);
    },
    gesicht: {
      augen(K) { for (const s of [-1, 1]) kopfAuge(K, { x: K.gx + s * 0.35, y: -0.03, rx: K.klein ? 0.2 : 0.165, ry: K.klein ? 0.2 : 0.155, s, weiss: lage(K.M).glut > 0.5 ? GLUT : LICHT, lid: "#5d625e", strich: LICHT }); },
      mund(K) {
        const { c, M, w, gx } = K, g = K.C.skin, b = 0.44 * (0.72 + M.w * 0.28), y = 0.63 - M.hoch * 0.05, bogen = M.s * 0.13, auf = Math.min(0.29, M.o * 0.42);
        if (M.wirbel > 0.5) { kopfLinie(c, svgPfad("M-.24 .74 L-.08 .62 L.08 .76 L.24 .62 L.4 .76 L.54 .64"), w * 1.25); return; }
        // kantig: der Kiefer öffnet sich wie eine Steinklappe
        const p = new Path2D(); p.moveTo(gx - b, y - bogen); p.lineTo(gx - b * 0.45, y + bogen * 0.4); p.lineTo(gx + b * 0.45, y + bogen * 0.4); p.lineTo(gx + b, y - bogen);
        if (auf < 0.03) { kopfLinie(c, p, w * 1.25); if (!K.klein) kopfLinie(c, svgPfad("M-.06 .81 L.38 .81"), w * 0.7, shade(g, -0.3)); return; }
        p.lineTo(gx + b * 0.8, y - bogen + auf * 0.85); p.lineTo(gx + b * 0.4, y + bogen * 0.3 + auf); p.lineTo(gx - b * 0.4, y + bogen * 0.3 + auf); p.lineTo(gx - b * 0.8, y - bogen + auf * 0.85); p.closePath();
        flaeche(c, p, M.z > 0.5 ? "#eef1e6" : "#2c2f36");
        drin(c, p, () => { c.translate(gx, 0); if (M.z > 0.5) kopfLinie(c, svgPfad("M-.2 .4 L-.2 1.1 M0 .4 L0 1.1 M.2 .4 L.2 1.1"), w * 0.5); else { const z = (y + bogen * 0.4 + 0.11).toFixed(2); flaeche(c, svgPfad(`M-.29 .4 L.29 .4 L.26 ${z} L-.26 ${z} Z`), "#eef1e6"); kopfLinie(c, svgPfad(`M0 .4 L0 ${z}`), w * 0.5); } });
        kopfLinie(c, p, w * 0.95);
      },
      brauen(K) { // eine Platte, die in der Mitte bricht, sobald sie sich bewegt
        const { c, M, w, gx } = K, g = shade(K.C.skin, 0.1), p = svgPfad("M-.02 -.12 L.56 -.14 L.62 .02 L.54 .13 L-.02 .13 Z"), haelften = fn => { for (const s of [-1, 1]) { c.save(); c.translate(gx, -0.36 - M.bh * 0.13 + M.bt * 0.05 - (s > 0 ? M.ba * 0.12 : 0)); c.scale(s, 1); c.rotate(-M.bt * 0.3); fn(s); c.restore(); } };
        haelften(() => kopfLinie(c, p, w * 1.9));
        haelften(s => { flaeche(c, p, g); if (!K.klein) { flaeche(c, svgPfad("M-.02 -.12 L.56 -.14 L.6 -.05 L-.02 -.03 Z"), shade(K.C.skin, 0.38)); flaeche(c, svgPfad("M-.02 .07 L.58 .06 L.54 .13 L-.02 .13 Z"), shade(K.C.skin, s * K.li < 0 ? -0.28 : -0.16)); } });
        if (Math.abs(M.bt) + M.ba > 0.25) { c.save(); c.translate(gx, -0.36 - M.bh * 0.13); kopfLinie(c, svgPfad("M0 -.1 L.03 0 L-.02 .1"), w * 0.7); c.restore(); }
      },
    },
    ueber(K) {
      const { c, M, w, gx } = K, n = svgPfad("M-.1 -.32 L.12 -.32 L.26 .37 L.2 .47 L-.18 .47 L-.24 .37 Z");
      c.save(); c.translate(gx + 0.02, -M.o * 0.04); teil(K, n, NASE, 0.9, 0.09, 0.3);
      if (!K.klein) { flaeche(c, svgPfad("M-.03 -.24 L.05 -.24 L.09 .3 L-.05 .3 Z"), shade(K.C.skin, 0.38)); kopfLinie(c, svgPfad("M-.12 .39 L-.05 .39 M.08 .39 L.15 .39"), w * 0.7); }
      c.restore();
      // Brocken platzen ab, solange er sich verzieht
      if (!K.klein && !K.ruhig && M.o > 0.35 && M.striche < 0.3) for (let i = 0; i < 4; i++) {
        const f = (K.t * 0.9 + i * 0.27) % 1, s = i % 2 ? 1 : -1, g = Math.min(1, (1 - f) * 4) * (1 - (i >> 1) * 0.3);
        c.save(); c.translate(s * (1.28 + f * 0.36), -0.5 + (i >> 1) * 0.5 - f * 0.5 + f * f * 1.3); c.rotate(s * f * 4); c.scale(g, g); kopfLinie(c, svgPfad(BROCKEN), w * 1.3); flaeche(c, svgPfad(BROCKEN), K.C.skin); c.restore();
      }
    },
  },
  // Steinschlag: Staubwolken und Splitter; rollt der Stein, reißt der Boden auf
  spur(c, o) {
    if (o.b.fxP === 3) { c.lineCap = "round"; for (const [lw, col] of [[7, "rgba(10,18,48,.75)"], [2.5, "rgba(255,255,255,.35)"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); o.B.forEach((p, i) => { const y = G + 3 + (p.id % 2 ? 6 : -2); if (i) c.lineTo(p.x, y); else c.moveTo(p.x, y); }); c.stroke(); } }
    stuecke(c, o.B, 2, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 50, y = p.y + p.ny * (z - 0.5) * 50; if (p.id % 6) wolke(c, x, y, 15 + k * 17, k < 0.4 ? "#d6d4c8" : "#b4b3a8"); else gedreht(c, x, y - 10, z * 6 + k * 5, () => shape(c, poly([[-17, -7], [-3, -18], [17, -6], [11, 14], [-11, 15]]), "#7b7e75", INK, 4)); });
    kern(c, o, "#e6e4d8", 1.2);
  },
  // Warnung am Boden, wo der Stein aufschlägt
  dazu(c, b, t) { if (b.fxP === 0) warnkreis(c, b.fxTX - (b.fxO ? -1 : 1) * 160, t); },
  // Der Ball ist ein Stein mit Rissen
  kleid(c, r, b) {
    c.rotate(b.a || 0); ballScheibe(c, r, "#c2c5bb", "#6e716a");
    c.strokeStyle = "#4b4e48"; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.2); c.lineTo(-r * 0.1, 0); c.lineTo(r * 0.2, -r * 0.5); c.moveTo(-r * 0.1, 0); c.lineTo(r * 0.1, r * 0.6); c.stroke();
  },
};
