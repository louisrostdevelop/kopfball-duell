// NPC: grau in grau, Punktaugen, gegossene Frisur, Tipp-Blase. Der Witz: das Gesicht bleibt fast leer, die Gefühle stehen in der Blase.
import { box, drillinge, drin, flaeche, INK, kern, KOPFRUND, kopfLinie, nebenbaelle, oval, shape, stuecke, svgPfad, teil } from "../../zeichnen.js";

const HAAR = "#666e7e", TINTE = "#59616f", E = { x: 0.3, y: 0.04, rx: 0.09, ry: 0.12 };
const FRISUR = "M-.99 .06 Q-1.12 -.86 -.4 -1.08 Q.5 -1.26 .88 -.7 Q1.02 -.44 .97 -.12 Q.84 -.24 .78 -.48 Q.3 -.44 -.16 -.62 Q-.4 -.4 -.62 -.38 L-.66 -.04 L-.84 .06 Z", OHR = "M-.84 0 Q-1.22 -.14 -1.19 .2 Q-1.15 .5 -.84 .42 Z";
const BLASE = "M-.28 -.34 L.28 -.34 Q.56 -.34 .56 -.02 Q.56 .3 .32 .3 Q.32 .4 .4 .5 Q.16 .46 .06 .3 L-.28 .3 Q-.56 .3 -.56 -.02 Q-.56 -.34 -.28 -.34 Z";
const STERN = "M0 -.2 L.055 -.065 L.2 -.06 L.085 .03 L.125 .17 L0 .09 L-.125 .17 L-.085 .03 L-.2 -.06 L-.055 -.065 Z", TROPFEN = "M0 -.2 Q.16 .02 .12 .1 Q0 .24 -.12 .1 Q-.16 .02 0 -.2 Z";
/** Zeichen in der Blase zur Miene: [Name, Stärke 0..1] */
function zeichen({ M }) {
  const z = [["stern", M.bogen], ["warnung", M.striche], ["warnung", Math.min(1, M.hoch) * (1 - M.bogen)], ["frage", M.wirbel], ["schweiss", M.v * (1 - M.wirbel)], ["haken", M.atem], ["wut", M.z], ["ball", (M.pup - 1) * 3.4], ["tropfen", -M.s * 1.3 * (1 - M.v) * (1 - Math.min(1, M.hoch))]];
  return z.reduce((a, b) => (b[1] > a[1] ? b : a), ["", 0.5]);
}
const malZeichen = {
  stern(K) { teil(K, svgPfad(STERN), "#ffcf3a", 0.7, 0.04); },
  warnung(K) { kopfLinie(K.c, svgPfad("M0 -.16 L0 .03"), 0.11, "#ff4a5e"); flaeche(K.c, oval(0, 0.16, 0.06), "#ff4a5e"); },
  frage(K) { kopfLinie(K.c, svgPfad("M-.09 -.1 Q-.06 -.2 .03 -.18 Q.13 -.14 .08 -.05 Q0 0 0 .05"), 0.085, "#8d5cf0"); flaeche(K.c, oval(0, 0.17, 0.052), "#8d5cf0"); },
  schweiss(K) { for (const s of [-1, 1]) { K.c.save(); K.c.translate(s * 0.15, s * 0.02); K.c.scale(0.8, 0.8); malZeichen.tropfen(K); K.c.restore(); } },
  ball(K) { const { c } = K; flaeche(c, oval(0, 0, 0.19), "#fff"); drin(c, oval(0, 0, 0.19), () => { flaeche(c, svgPfad("M0 -.09 L.085 -.03 L.055 .07 L-.055 .07 L-.085 -.03 Z"), INK); kopfLinie(c, svgPfad("M0 -.09 L0 -.2 M.085 -.03 L.2 -.07 M.055 .07 L.12 .17 M-.055 .07 L-.12 .17 M-.085 -.03 L-.2 -.07"), 0.04); }); kopfLinie(c, oval(0, 0, 0.19), 0.055); },
  haken(K) { kopfLinie(K.c, svgPfad("M-.15 .02 L-.04 .13 L.17 -.12"), 0.1, "#23b26d"); },
  wut(K) { kopfLinie(K.c, svgPfad("M-.16 -.05 Q-.05 -.05 -.05 -.16 M.05 -.16 Q.05 -.05 .16 -.05 M.16 .05 Q.05 .05 .05 .16 M-.05 .16 Q-.05 .05 -.16 .05"), 0.075, "#ff4a5e"); },
  tropfen(K) { teil(K, svgPfad(TROPFEN), "#6fd6ff", 0.7, 0.03); },
};

export default {
  kopf: {
    form: KOPFRUND, symbol: 0.92, wangen: false,
    mienen: {
      ruhe: { oben: 0, s: 0, w: 0.8, bt: 0 }, gespannt: { pup: 1.3, s: 0.25, o: 0.12, w: 0.7 }, angst: { v: 0.8, w: 0.9, bt: -0.6, tropfen: 0 }, jubel: { s: 0.55, o: 0.5, w: 1.05, hoch: 0.2 }, traurig: { s: -0.75, bt: -0.8, traene: 0 },
      pfosten: { o: 0.75, s: -0.4, w: 0.6, hoch: 1, bt: -0.4 }, erleichtert: { s: 0.3, o: 0, w: 0.9, atem: 1 }, kampf: { s: 0, o: 0.5, w: 1.1, bt: 0.8 }, schreck: { w: 0.55, o: 0.7, hoch: 0.6 }, anstrengung: { o: 0.6, w: 1.3, bt: 1, s: 0 }, benommen: { zunge: 0, w: 0.9 },
    },
    augen: E, braue: { x: 0.3, y: -0.24, l: 0.19, h: 0.065, col: TINTE }, mund: { y: 0.57, b: 0.25, h: 0.36, innen: TINTE, zahn: "#e9edf3" },
    umriss: () => [svgPfad(FRISUR), svgPfad(OHR)],
    bewegt(K) {
      const { c, M, w } = K, [name, k] = zeichen(K), an = name ? Math.min(1, (k - 0.5) * 2) : 0, g = 0.94 + 0.22 * an, frei = Math.min(1, Math.max(M.hoch, M.bogen)), x = -0.7 + 0.42 * frei, y = -1.29 - 0.04 * an - 0.24 * Math.min(1, M.hoch) * (1 - M.bogen) + (K.ruhig ? 0 : Math.sin(K.t * 2.2) * 0.015), b = new Path2D();
      b.addPath(svgPfad(BLASE), { a: g, b: 0, c: 0, d: g, e: x, f: y });
      return { rand: [b], malen() {
        flaeche(c, b, "#fff"); kopfLinie(c, b, w * (K.klein ? 0.55 : 0.9));
        c.save(); c.translate(x, y); c.scale(-K.li * g, g);
        if (name) { const z = (0.85 + 0.34 * an) * (K.klein ? 1.1 : 1); c.translate(0, -0.02); c.scale(z, z); malZeichen[name](K); } else for (const i of [-1, 0, 1]) { // Punkte heben sich nacheinander
          const f = K.uhr && !K.ruhig ? ((K.t / 1.3 - (i + 1) * 0.16) % 1 + 1) % 1 : 1, h = f < 0.5 ? (1 - Math.cos(f * 4 * Math.PI)) / 2 : 0;
          flaeche(c, oval(i * 0.23, 0.01 - h * 0.07, K.klein ? 0.09 : 0.075), h > 0.5 ? TINTE : "#8c95a5");
        }
        c.restore();
      } };
    },
    hinten(K) { teil(K, svgPfad(OHR), K.C.skin, 1, 0.07); if (!K.klein) kopfLinie(K.c, svgPfad("M-1.06 .08 Q-1.1 .22 -1 .3"), 0.05, "#7c8591"); },
    vorn(K) { teil(K, svgPfad(FRISUR), HAAR, 1, 0.12, 0.26); if (!K.klein) for (const d of ["M-.22 -.94 Q-.6 -.84 -.74 -.52", "M.02 -.98 Q.36 -.98 .6 -.76"]) kopfLinie(K.c, svgPfad(d), 0.06, "#a3acbb"); },
    gesicht: {
      augen(K) { // Punkte: zu ist ein Strich, Freude ein kleiner Bogen, benommen ein Kreuz, Anstrengung zugekniffen
        const { c, M, w } = K, d = svgPfad(M.wirbel > 0.5 ? "M-.09 -.09 L.09 .09 M.09 -.09 L-.09 .09" : M.bogen > 0.5 ? "M-.13 .05 Q0 -.15 .13 .05" : "M-.12 0 L.12 0"), kneif = svgPfad("M.12 -.1 L-.08 0 L.12 .1"), g = (1 + 0.4 * M.striche + 0.15 * M.hoch) * (K.klein ? 1.35 : 1);
        for (const s of [-1, 1]) {
          const x = K.gx + s * E.x + K.blick.x * 0.05, y = E.y + K.blick.y * 0.05 - M.hoch * 0.05;
          if (M.wirbel > 0.5 || M.oben > 0.6) { c.save(); c.translate(x, y); if (M.kneif > 0.5) c.scale(s, 1); kopfLinie(c, M.kneif > 0.5 ? kneif : d, w * 1.15); c.restore(); } else flaeche(c, oval(x, y, E.rx * g, E.ry * g * (1 - M.oben)), "#0b1030");
        }
      },
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M.03 .1 L.13 .32 L0 .33"), w * 0.8); c.restore(); },
  },
  // Copy-Paste: Fenster stapeln sich hinter allen drei Bällen
  spur(c, o) {
    if (!o.an) return;
    for (const B of drillinge(o)) {
      stuecke(c, B, 4, (p, k) => { const w = 52 - k * 14, h = 40 - k * 10; shape(c, box(p.x - w / 2, p.y - h / 2, w, h, 4), "#eef2fb", INK, 4); c.fillStyle = "#4a7dff"; c.fillRect(p.x - w / 2 + 2, p.y - h / 2 + 2, w - 4, 8); c.fillStyle = "#aab6d3"; c.fillRect(p.x - w / 2 + 7, p.y - 1, w - 22, 4); c.fillRect(p.x - w / 2 + 7, p.y + 7, w - 14, 4); });
      if (B[0]) kern(c, { ...o, x: B[0].x, y: B[0].y }, "#fff");
    }
  },
  // Die beiden anderen Bälle: wie der echte
  dazu(c, b, t, o) { nebenbaelle(c, b, o); },
};
