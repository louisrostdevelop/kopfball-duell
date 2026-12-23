// Tank: grimmiger Brocken mit weichem Kern. Glatze, Schweißband, buschige Brauen, Lockenbart. Der Bart geht mit dem Kiefer mit, das
// Band rutscht, und vor dem Superschuss dampfen die Ohren.
import { drin, flaeche, glanz, linie, mund, oval, pf, teil } from "../gesicht.js";

const BART = "#a94f22", DUNKEL = "#773818", HELL = "#d98244", BUSCH = "#8a3c18", DAMPF = "M-.26 .12 Q-.36 -.02 -.2 -.1 Q-.14 -.3 .04 -.22 Q.24 -.3 .24 -.08 Q.38 .04 .22 .14 Q.1 .26 -.02 .18 Q-.16 .26 -.26 .12 Z", klemm = v => Math.max(0, Math.min(1, v));
/** Kopf mit hoher Glatze: über dem Schweißband bleibt Platz */
const FORM = "M0 -1.13 C.58 -1.13 .957 -.68 .957 -.06 C.957 .55 .55 .957 0 .957 C-.55 .957 -.957 .55 -.957 -.06 C-.957 -.68 -.58 -1.13 0 -1.13 Z";
/** Vollbart: der untere Teil sinkt mit dem Kiefer (d) und schaukelt nach (q), sträubt sich beim Super (z zieht die Locken nach außen) und hängt bei Kummer lang und schmal herab. hell > 0: die beleuchtete Fläche, auf der Schattenseite und unten schmaler */
function bart(K, hell = 0) {
  const { M, li } = K, kummer = klemm(-M.lidT * 1.25), kampf = Math.max(klemm(M.lidT * 1.8 - 0.8), klemm(M.kneif)), d = M.o * 0.13 + 0.02 * M.hoch + 0.2 * kummer, q = K.ruhig ? 0 : Math.sin(K.t * 2.8) * 0.018 + Math.sin(K.t * 11) * 0.035 * klemm(M.bogen);
  const n = (x0, y0, f = 1) => { const x = x0 * (1 - 0.13 * kummer * f), y = y0; return `${(x + q * f + li * hell * Math.max(0, 1.1 - x * li)).toFixed(3)} ${(y + d * f - hell * y).toFixed(3)}`; };
  const l = (x, y, f = 1) => n(x * (1 + 0.2 * kampf), y + (y - 0.2) * 0.22 * kampf, f);   // Außenpunkt einer Locke
  return new Path2D(`M-.97 -.06 Q-1.2 .1 -1.12 .3 Q${l(-1.3, 0.5, 0.4)} ${n(-1.1, 0.66, 0.6)} Q${l(-1.14, 0.95)} ${n(-0.8, 0.94)} Q${l(-0.64, 1.2)} ${n(-0.32, 1.07)} Q${l(0, 1.28)} ${n(0.32, 1.08)} Q${l(0.64, 1.2)} ${n(0.8, 0.93)} Q${l(1.14, 0.93)} ${n(1.1, 0.64, 0.6)} Q${l(1.3, 0.48, 0.4)} 1.12 .29 Q1.2 .1 .97 -.06 Q.86 .36 .6 .34 Q.16 .24 -.3 .34 Q-.78 .38 -.97 -.06 Z`);
}
/** Schweißband: rutscht bei Kummer und Anstrengung nach unten, hüpft vor Schreck hoch; auf die Kopfform beschnitten */
function band(K) {
  const { M } = K, h = klemm(-M.lidT * 1.25) * 0.1 + klemm(M.kneif) * 0.06 - klemm(M.hoch) * 0.05, u = -0.42 + h, o = -0.74 + h;
  return new Path2D(`M-1.2 ${u + 0.1} Q0 ${u - 0.24} 1.2 ${u + 0.1} L1.2 ${o + 0.1} Q0 ${o - 0.22} -1.2 ${o + 0.1} Z`);
}
const ohr = s => oval(s * 1.01, -0.12, 0.18, 0.21);

export default {
  form: FORM, wangen: "#e58a6a",
  mienen: {
    ruhe: { oben: 0.13, lidT: 0.4, bh: -0.12, bt: 0.62, s: -0.32, w: 0.9 }, jubel: { bh: 0.55, o: 1.05, lidT: 0 }, gespannt: { bt: 0.25, lidT: 0 }, kampf: { o: 0.52 }, anstrengung: { o: 0.44 }, angst: { o: 0.4, v: 0, s: -0.6, w: 0.8, lidT: 0 }, traurig: { w: 0.9, v: 0.35, s: -1.2 }, schreck: { lidT: 0 }, pfosten: { lidT: 0 },
  },
  augen: { x: 0.285, y: -0.03, rx: 0.255, ry: 0.27 }, braue: { x: 0.31, y: -0.33, l: 0.29, h: 0.13, col: BUSCH, kante: "#f3bd8e" }, mund: { y: 0.57, b: 0.29, h: 0.4 },
  orte: { atem: [1.62, 0.34], kopf: [1.02, -0.62, -0.4], hoch: [1.3, -0.5, 0.25] },
  umriss: () => [ohr(-1), ohr(1)],
  hinten(K) { for (const s of [-1, 1]) { teil(K, ohr(s), K.C.skin, 1, 0.06); if (!K.klein) linie(K.c, pf(s < 0 ? "M-1.08 -.2 Q-1.13 -.1 -1.05 -.02" : "M1.08 -.2 Q1.13 -.1 1.05 -.02"), K.w * 0.7); } },
  vorn(K) { glanz(K.c, K.li * 0.34, -0.95, 0.15, 0.05, K.li * 0.42, 0.9); },
  bewegt(K) {
    const { c, M } = K, B = bart(K), S = band(K), F = pf(FORM);
    return { rand: [B], malen() {
      const strich = K.w * (K.klein ? 0.62 : 1); drin(c, F, () => { flaeche(c, S, K.C.acc); if (!K.klein) { c.save(); c.translate(0, 0.1); linie(c, S, 0.09, "#ffc27a"); c.restore(); } linie(c, S, strich * 0.85); }); linie(c, F, K.w); flaeche(c, B, K.klein ? BART : DUNKEL);
      if (!K.klein) flaeche(c, bart(K, 0.075), BART);
      linie(c, B, strich); if (K.klein) return;
      const d = M.o * 0.13;
      c.save(); c.translate(0, d); for (const q of ["M-.82 .46 Q-.8 .66 -.66 .74", "M-.46 .8 Q-.4 .94 -.24 .95", "M.86 .42 Q.9 .6 .78 .7", "M.52 .86 Q.46 .97 .32 .97"]) linie(c, pf(q), 0.055, HELL); c.restore();
      const dampf = klemm((M.lidT - 0.45) * 2.2) + klemm(M.kneif);
      if (dampf > 0.05) for (const s of [-1, 1]) { // Wölkchen aus den Ohren, links und rechts abwechselnd
        const f = K.ruhig ? 0.45 : (K.t * 1.1 + (s > 0 ? 0.5 : 0.1)) % 1, g = Math.sin(Math.PI * Math.min(1, f * 1.15 + 0.1)) * dampf, W = pf(DAMPF);
        if (g > 0.05) { c.save(); c.translate(s * (1.22 + f * 0.3), -0.26 - f * 0.34); c.scale(s * g, g); linie(c, W, K.w * 2.6 / g, "#fff"); linie(c, W, K.w * 1.5 / g); flaeche(c, W, "#fff"); linie(c, pf("M-.1 .06 Q0 .14 .1 .05"), 0.05, "#a9bfe0"); c.restore(); }
      }
    } };
  },
  gesicht: {
    mund(K) { // Mund sitzt in dunklerem Bart, damit er sich absetzt
      const { M, c } = K, x = K.gx, y = 0.57 + (M.s < 0 ? 0.03 : 0);
      if (!K.klein) flaeche(c, oval(x, y + M.o * 0.08, 0.34 + M.w * 0.06, 0.2 + M.o * 0.08), "#8c3d19");
      if (!K.klein && M.o < 0.15 && M.v < 0.3) { const p = oval(x, y + 0.11, 0.13, 0.055); flaeche(c, p, "#e88f78"); linie(c, p, K.w * 0.7); }   // Schmolllippe
      mund(K, x, y, { b: 0.29, h: 0.4, unten: 0.94 });
    },
  },
  ueber(K) { // Schnurrbart: hebt und teilt sich mit dem Mund, darüber die Knollennase
    const { c, M, w, gx } = K, hoch = Math.max(M.o * 0.1, M.s < 0 ? -M.s * 0.05 : 0), kipp = -0.1 * M.s - M.o * 0.12;
    for (const s of [-1, 1]) {
      c.save(); c.translate(gx + s * M.o * 0.035, 0.41 - hoch); c.scale(s, 1); c.rotate(kipp);
      const p = pf("M-.02 -.08 Q.24 -.2 .48 .02 Q.56 .1 .62 0 Q.62 .24 .36 .17 Q.12 .13 -.02 .07 Z"); flaeche(c, p, "#c9682f"); if (!K.klein) linie(c, pf("M.12 -.05 Q.28 -.08 .4 .03"), 0.05, "#eda063"); linie(c, p, w * 0.8); c.restore();
    }
    const n = oval(gx + 0.05, 0.27 - hoch * 0.4, 0.17, 0.125); teil(K, n, "#ef9a78", 0.8, 0.05); if (!K.klein) glanz(c, gx + 0.05 + K.li * 0.06, 0.22 - hoch * 0.4, 0.045, 0.03);
  },
};
