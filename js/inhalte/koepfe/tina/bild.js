// Tina: Wirbelwind. Türkise Lockenwolke, vom Wind nach hinten geweht, obenauf eine eingerollte Tolle.
// Die Tolle lebt mit: beim Tor federt sie wild, bei Kummer hängt sie, vor Schreck streckt sie sich.
import { flaeche, G, INK, kern, KOPFRUND, linie, oval, spurBand, stuecke, svgPfad, teil } from "../../zeichnen.js";

const HAAR = "#14b8a6", HELL = "#8df7e0", TIEF = "#0b7f78";
const WOLKE = "M-.78 .72 A.24 .24 0 0 1 -1.21 .44 A.28 .28 0 0 1 -1.38 -.04 A.32 .32 0 0 1 -1.29 -.61 A.35 .35 0 0 1 -.84 -1.08 A.35 .35 0 0 1 -.22 -1.22 A.32 .32 0 0 1 .4 -1.14 A.29 .29 0 0 1 .84 -.79 A.24 .24 0 1 1 .74 -.34 Z";
const KRINGEL = "M-.86 .57 A.14 .14 0 1 0 -1.1 .55 A.08 .08 0 0 0 -.98 .52 M-1.04 .24 A.17 .17 0 1 0 -1.32 .22 A.1 .1 0 0 0 -1.18 .19 M-1.04 -.2 A.19 .19 0 1 0 -1.36 -.23 A.11 .11 0 0 0 -1.2 -.27 M-.8 -.66 A.21 .21 0 1 0 -1.16 -.68 A.12 .12 0 0 0 -.98 -.72 M-.56 -.98 A.2 .2 0 0 1 -.22 -1.04 M.36 -1.02 A.2 .2 0 0 1 .62 -.9";
const SCHEITEL = "M-.97 .02 C-1.05 -.74 -.58 -1.05 0 -1.05 C.53 -1.05 .88 -.82 .95 -.36", FRANSEN = "Q.8 -.36 .74 -.5 Q.6 -.4 .46 -.56 Q.28 -.44 .12 -.6 Q-.08 -.46 -.24 -.58 Q-.36 -.38 -.56 -.46 Q-.6 -.22 -.79 -.26 Q-.8 -.04 -.97 .02", PONY = `${SCHEITEL} ${FRANSEN} Z`;
const ANSATZ = "M-.7 -.71 C-.5 -.92 -.25 -.995 0 -.995 C.25 -.995 .48 -.91 .62 -.77";
const LOCKEN = "M-.69 -.58 A.11 .11 0 1 1 -.51 -.6 A.06 .06 0 0 1 -.6 -.62 M-.24 -.72 A.11 .11 0 1 1 -.05 -.74 A.06 .06 0 0 1 -.14 -.76 M.27 -.72 A.11 .11 0 1 1 .45 -.73 A.06 .06 0 0 1 .36 -.75";
/**
 * Eingerollte Tolle: wächst breit aus (x, y) in Richtung ri (0 = nach oben), läuft spitz zu und rollt sich ein.
 * lang: Länge, rolle: 1 gerollt, 0 gestreckt, s: Drehsinn, b: halbe Breite am Ansatz, grund: dessen Neigung. Liefert Umriss, Glanz- und Schattenlinie.
 */
function tolle(x, y, ri, lang, rolle, s, b, grund) {
  const L = [], R = [], mitte = new Path2D(), innen = new Path2D(), n = 13; let a = ri;
  for (let i = 0; i <= n; i++) {
    const f = i / n, h = b * Math.pow(1 - f, 0.75) + 0.02, l = lang * (1 - f * 0.45 * rolle) / n, u = Math.cos(i ? a : grund) * h, v = Math.sin(i ? a : grund) * h;
    L.push([x - u, y - v]); R.push([x + u, y + v]); if (f > 0.16 && f < 0.86) { mitte.lineTo(x - s * u * 0.35, y - s * v * 0.35); innen.lineTo(x + s * u * 0.72, y + s * v * 0.72); }
    a += s * rolle * (0.04 + f * 0.8); x += Math.sin(a) * l; y -= Math.cos(a) * l;
  }
  const p = new Path2D(), E = [...L, ...R.reverse()]; p.moveTo(...E[0]);   // unten offen
  for (let i = 1; i < E.length - 1; i++) p.quadraticCurveTo(...E[i], (E[i][0] + E[i + 1][0]) / 2, (E[i][1] + E[i + 1][1]) / 2);
  p.lineTo(...E[E.length - 1]);
  return { p, mitte, innen };
}

/** Oben nur eine feine Haarlinie, damit das Pony nicht wie ein Stirnband wirkt */
const scheitel = K => linie(K.c, svgPfad(SCHEITEL), K.w * 0.7, TIEF);

export default {
  kopf: {
    form: KOPFRUND, wangen: "#f79c86",
    mienen: { ruhe: { oben: 0.03, s: 0.75, bh: 0.3, bt: -0.05, w: 0.95 }, gespannt: { o: 0.42, w: 1.05 }, jubel: { w: 1.6 }, kampf: { schief: 0.4 } },
    augen: { x: 0.3, y: 0.05, rx: 0.285, ry: 0.34 }, braue: { x: 0.32, y: -0.39, l: 0.23, h: 0.085, col: TIEF }, mund: { y: 0.59, b: 0.27, h: 0.42 },
    umriss: () => [svgPfad(WOLKE)],
    hinten(K) { teil(K, svgPfad(WOLKE), HAAR, 1, 0.1, 0.3); if (!K.klein) linie(K.c, svgPfad(KRINGEL), 0.05, TIEF); },
    vorn(K) {
      const { c, w } = K;
      teil(K, svgPfad(PONY), HAAR, 1, 0.08, 0.3, 0); linie(c, svgPfad(SCHEITEL), w * 1.3, HAAR); scheitel(K);
    },
    bewegt(K) {
      const { M, c, w } = K, t = K.ruhig ? 0 : K.t, wind = Math.max(M.bogen, M.z * 0.7), kummer = Math.max(M.traene, M.v * 0.55), strack = Math.max(M.striche, Math.min(1, Math.max(0, M.hoch - 1) * 4));
      const wipp = Math.sin(t * 3.1) * 0.05 + Math.sin(t * 11) * 0.14 * wind, lang = 1 + strack * 0.12 + wind * 0.1 + Math.sin(t * 6.2) * 0.03 - M.kneif * 0.18, rolle = 0.93 - strack * 0.58 - kummer * 0.23;
      const klein = tolle(-0.47, -0.95, -0.62 + wipp * 1.3 - kummer * 0.45 + strack * 0.25, lang * 0.95, rolle, -1, 0.21, -0.46), gross = tolle(0.1, -1.02, -0.25 + wipp + kummer * 0.95 + strack * 0.2, lang * 1.4, rolle, 1, 0.31, 0.13);
      return { rand: [klein.p, gross.p], malen() {
        // Schatten auf der Seite, zu der sich die Tolle rollt; unten offen, der Ansatz verschwindet unter dem Scheitel
        for (const { p, mitte, innen } of [klein, gross]) { flaeche(c, p, HAAR); if (!K.klein) { linie(c, innen, 0.1, TIEF); linie(c, mitte, 0.045, HELL); } linie(c, p, K.klein ? w * 0.62 : w); }
        linie(c, svgPfad(ANSATZ), 0.075, HAAR); scheitel(K); if (!K.klein) linie(c, svgPfad(LOCKEN), 0.05, HELL);
      } };
    },
    nase({ c, w, gx, klein }) { linie(c, svgPfad("M.12 .37 Q.2 .43 .28 .37"), w * 0.8); if (!klein) for (const [x, y] of [[-0.56, 0.44], [-0.44, 0.52], [-0.4, 0.39], [0.46, 0.45], [0.56, 0.38]]) flaeche(c, oval(gx + x, y, 0.028), "#d4835a"); },
  },
  // Tornado: Windhose unter dem Ball, danach Ringe entlang der Bahn
  spur(c, o) {
    if (o.b.fxP === 0 && o.an) {
      const n = o.hi ? 9 : 6, H = Math.max(30, G - o.y - 6);
      for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1), y = o.y + 14 + H * k, x = o.x + Math.sin(o.t * 9 + k * 5) * 16 * k, rx = 58 - 40 * k, a = o.t * 14 + i; for (const [lw, col] of [[16, INK], [10, i % 2 ? "#5effc8" : "#d9fff1"]]) { c.lineWidth = lw; c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.ellipse(x, y, rx, rx * 0.26, 0, a, a + 4.6); c.stroke(); } }
    } else {
      spurBand(c, o.B, o.r * 1.5, "rgba(94,255,200,.4)", 0, 0.8);
      stuecke(c, o.B, 3, (p, k) => { const w = Math.atan2(p.ny, p.nx) - Math.PI / 2, a = o.t * 14 + p.id; for (const [lw, col] of [[15, INK], [9, p.id % 2 ? "#5effc8" : "#d9fff1"]]) { c.lineWidth = lw * (1 - k * 0.4); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.ellipse(p.x, p.y, 9 + k * 6, 30 + k * 16, w, a, a + 4.4); c.stroke(); } });
    }
    kern(c, o, "#d9fff1");
  },
};
