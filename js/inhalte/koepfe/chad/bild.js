// Chin Chad: das größte Kinn der Liga, mit Kerbe und Dreitagebart, dazu Tolle und Zahnpastalächeln. Das Kinn spielt mit: Es schiebt
// sich beim Super vor, fällt beim Pfosten herunter und bibbert nach dem Gegentor. Beim Tor zwinkert er, und ein Zahn blitzt.
import { augenpaar, clamp, drin, flaeche, flamme, herz, INK, kern, kopfAuge, kopfLinie, mund, shade, shape, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const FORM = "M0 -.95 Q.78 -.95 .82 -.3 L.86 .04 L1.07 .34 L1.05 .6 L.74 .96 L-.62 .96 L-.98 .6 L-1.01 .34 L-.85 .04 L-.82 -.3 Q-.78 -.95 0 -.95 Z";
const HAAR = "M-.84 .06 Q-1 -.5 -.86 -.82 Q-.62 -1.1 .1 -1.1 Q.7 -1.12 .9 -.78 Q.92 -.68 .82 -.58 Q.44 -.84 -.06 -.76 Q-.5 -.7 -.6 -.4 Q-.62 -.1 -.67 .06 Z";
// Tolle um ihren Ansatz am Hinterkopf (WURZEL): vorn mit Kontur und Spitze, hinten läuft sie offen in die Haare
const TOLLE = "M0 0 Q.08 -.34 .58 -.48 Q1.1 -.62 1.5 -.5 Q1.76 -.42 1.98 -.6 Q2.1 -.14 1.8 .1 Q1.56 .26 1.34 .14 Q.94 .02 .5 .26", UNTEN = "M2 -.5 Q2.1 -.14 1.8 .1 Q1.56 .26 1.34 .14 Q1 .04 .66 .16", WURZEL = [-0.78, -0.94];
const BALLEN = "M-.36 -.02 Q-.34 -.2 -.12 -.18 Q.02 -.17 .04 -.08 Q.06 -.17 .22 -.18 Q.44 -.2 .46 -.02 Q.46 .2 .24 .2 Q.08 .2 .04 .12 Q0 .2 -.14 .2 Q-.36 .2 -.36 -.02 Z";
const BART = "#81604a", DUNKEL = "#573c2a", HELL = "#9c7857", KURZ = "#5d4630", STERN = "M0 -.2 Q.03 -.03 .2 0 Q.03 .03 0 .2 Q-.03 .03 -.2 0 Q-.03 -.03 0 -.2 Z", E = { x: 0.28, y: -0.13, rx: 0.215, ry: 0.23 };

/** Kinn als offener Bogen: hängt fest am Kiefer, die Unterkante liegt bei (x, y) */
function kinnbogen(x, y) {
  const p = new Path2D(); p.moveTo(-0.67, 0.91); p.lineTo(x - 0.52, y + 0.14); p.quadraticCurveTo(x - 0.42, y + 0.3, x - 0.26, y + 0.3); p.lineTo(x + 0.32, y + 0.3); p.quadraticCurveTo(x + 0.5, y + 0.3, x + 0.58, y + 0.14); p.lineTo(0.78, 0.91); return p;
}

/** Eigene Lage aus der Miene: kinn: Lage nach unten, vor: nach vorn geschoben, bibber: Zittern, welle: Drehung der Tolle */
function lage(M) {
  const traurig = clamp(-M.lidT / 0.6, 0, 1), kampf = clamp((M.lidT - 0.2) / 0.5, 0, 1), pfosten = clamp(-M.s * M.o * 1.2 - 0.4, 0, 1);
  return {
    kinn: M.tropfen * 0.1 + M.bogen * 0.3 + pfosten + kampf * 0.2 + M.striche * 0.9 + M.wirbel * 0.4,
    vor: M.bogen * 0.4 + kampf + M.kneif * 0.7 - M.tropfen * 0.4 - traurig * 0.3 - pfosten * 0.2 - M.striche * 0.4, bibber: M.tropfen * 0.6 + traurig + M.kneif * 0.3,
    welle: M.tropfen * 0.06 + traurig * 0.17 + pfosten * 0.08 + M.atem * 0.04 + M.wirbel * 0.12 - M.bogen * 0.13 - kampf * 0.08 - M.striche * 0.2 - M.kneif * 0.04,
  };
}

export default {
  kopf: {
    form: FORM, wangen: false,
    mienen: {
      ruhe: { oben: 0.18, lidT: 0.15, s: 0.75, schief: 0.5, o: 0.5, z: 1, w: 1.15, bt: 0.2, ba: 0.6 },
      gespannt: { s: 0.85, o: 0.6, z: 1, ba: 0.5 },
      angst: { w: 1.5, v: 1.3 },
      jubel: { z: 1, w: 1.6, o: 0.95, hoch: 0.3, ba: 0.8 },
      traurig: { o: 0.3, traene: 0, w: 1.1, z: 0 },
      pfosten: { hoch: 0.6, o: 1.1, bh: 0.2 },
      erleichtert: { z: 0 },
      kampf: { w: 1.5, o: 0.72 },
      anstrengung: { w: 1.5 },
      schreck: { hoch: 0.6, o: 1, bh: 0.4 },
      benommen: { w: 1.4 },
    },
    augen: E, mund: { y: 0.42, b: 0.31, h: 0.42, unten: 1.02 }, braue: { x: 0.3, y: -0.45, l: 0.31, h: 0.16, col: "#2c1f14", kante: "#f6d3ae" },
    umriss: () => [svgPfad(HAAR)],
    vorn(K) {
      const { c, w } = K;
      drin(c, svgPfad(FORM), () => { // Dreitagebart, der Mund bleibt frei
        flaeche(c, svgPfad("M-1.1 -.1 L-.8 -.06 Q-.76 .3 -.5 .3 Q-.3 .16 .14 .22 Q.5 .16 .66 .3 Q.8 .26 .8 -.04 L1.2 -.1 L1.2 1.2 L-1.2 1.2 Z"), BART);
        flaeche(c, svgPfad(K.li < 0 ? "M1.1 0 Q.98 .7 .5 1.1 L1.1 1.1 Z" : "M-1.1 0 Q-.98 .7 -.4 1.1 L-1.1 1.1 Z"), DUNKEL);
      });
      kopfLinie(c, svgPfad(FORM), w); teil(K, svgPfad(HAAR), KURZ, 1, 0.1, 0.3);
      // Deckhaar, läuft in Fransen in die kurzen Seiten aus
      drin(c, svgPfad(HAAR), () => flaeche(c, svgPfad("M-1.2 -.62 L-.86 -.5 L-.84 -.64 L-.68 -.46 L-.62 -.62 L-.44 -.5 L1.2 -.5 L1.2 -1.3 L-1.2 -1.3 Z"), K.C.hair)); kopfLinie(c, svgPfad(HAAR), w * (K.klein ? 0.62 : 1));
      if (!K.klein) for (const d of ["M-.76 -.5 Q-.7 -.3 -.74 -.12", "M.5 .0 Q.6 .08 .74 .04"]) kopfLinie(c, svgPfad(d), 0.05, d[1] === "-" ? HELL : shade(K.C.skin, -0.25));
    },
    bewegt(K) {
      const { c } = K, L = lage(K.M), zeit = K.ruhig ? 0 : K.t, dreh = L.welle * 0.7 + Math.sin(zeit * 2.4) * 0.014;
      const wo = new DOMMatrix().translate(...WURZEL).rotate(dreh * 57.3), kx = 0.06 + L.vor * 0.1 + Math.sin(zeit * 26) * 0.022 * L.bibber, ky = 0.88 + L.kinn * 0.14, tolle = new Path2D(), kinn = kinnbogen(kx, ky);
      tolle.addPath(svgPfad(TOLLE), wo);
      return { rand: [tolle, kinn], malen() {
        flaeche(c, tolle, K.C.hair);
        if (!K.klein) drin(c, tolle, () => { c.transform(wo.a, wo.b, wo.c, wo.d, wo.e, wo.f); kopfLinie(c, svgPfad(UNTEN), 0.2, shade(K.C.hair, -0.35)); for (const d of ["M.16 -.04 Q.4 -.28 .9 -.36 Q1.4 -.44 1.74 -.28", "M.3 .1 Q.7 -.14 1.2 -.16 Q1.5 -.17 1.7 -.08"]) kopfLinie(c, svgPfad(d), 0.055, HELL); });
        kopfLinie(c, tolle, K.w * (K.klein ? 0.62 : 1));
        const voll = new Path2D(kinn); voll.lineTo(0.66, 0.78); voll.lineTo(-0.55, 0.78); flaeche(c, voll, BART); kopfLinie(c, kinn, K.w);
        c.save(); c.translate(kx, ky);
        if (!K.klein) flaeche(c, svgPfad(BALLEN), HELL); kopfLinie(c, svgPfad("M.04 -.06 Q.02 .02 .04 .13"), K.w * 0.95); c.restore();
      } };
    },
    gesicht: {
      augen(K) { // beim Tor zwinkert er mit dem hinteren Auge
        if (K.M.bogen < 0.52) { augenpaar(K, E, K.C); return; }
        kopfAuge(K, { ...E, x: K.gx - E.x, s: -1 });
        kopfAuge({ ...K, M: { ...K.M, bogen: 0, oben: 0.08, pup: 1.1 } }, { ...E, x: K.gx + E.x, s: 1, lid: shade(K.C.skin, -0.16) });
      },
      mund(K) {
        mund(K, K.gx + 0.02, 0.44, { b: 0.31, h: 0.42, unten: 1.04 + lage(K.M).kinn * 0.1 });
        const { M, c } = K; if (K.klein || M.z < 0.6 || M.s < 0.55 || !K.uhr) return;
        // Zahnblitzer
        const u = K.ruhig ? 0.25 : (K.t * 0.45) % 1; if (u > 0.4) return;
        const g = Math.sin(u / 0.4 * Math.PI); c.save(); c.translate(K.gx + 0.3 * M.w, 0.44 + M.o * 0.1); c.rotate(u); c.scale(g, g); kopfLinie(c, svgPfad(STERN), K.w * 1.1); flaeche(c, svgPfad(STERN), "#fff"); c.restore();
      },
    },
    nase({ c, w, gx, C }) { kopfLinie(c, svgPfad(`M${(gx + 0.05).toFixed(2)} -.02 L${(gx + 0.14).toFixed(2)} .15 L${gx.toFixed(2)} .19`), w * 0.8, shade(C.skin, -0.45)); },
  },
  // Rizz-Ball: Herzen in Schlangenlinie
  spur(c, o) {
    flamme(c, o.B, o.r, [["#ff4f9a", 1, 0.95], ["#ffd0e4", 0.4, 0.75]], o.t, 0, 0);
    stuecke(c, o.B, 4, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 60, y = p.y + p.ny * (z - 0.5) * 60 - k * 40, s = 16 + z * 8; shape(c, herz(x, y, s), p.id % 8 ? "#ff4f9a" : "#ffb3d2", INK, 4); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(x - s * 0.5, y - s * 0.4, s * 0.2, 0, TAU); c.fill(); });
    kern(c, o, "#ffe3ef");
  },
};
