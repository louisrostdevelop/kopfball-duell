// Tina: Wirbelwind. Runde türkise Lockenwolke, nach hinten voller, obenauf eine bauschige Tolle, die sich zur Schnecke dreht.
// Jede Locke lebt mit: beim Tor hüpfen sie der Reihe nach, bei Kummer sacken sie zusammen, vor Schreck plustert sich die Wolke auf.
import { flaeche, G, INK, kern, KOPFRUND, kopfLinie, oval, spurBand, stuecke, svgPfad } from "../../zeichnen.js";

const HAAR = "#14b8a6", HELL = "#8df7e0", TIEF = "#0b7f78";
// Locken: x, y, Radius, Drehung des Kringels (0 = keiner); erst die Wolke von hinten unten nach vorn, dann der Pony, zuletzt dessen Mitte
const LOCKEN = [[-0.96, 0.62, 0.21, 2.4], [-1.11, 0.27, 0.26, 2.9], [-1.15, -0.18, 0.29, 3.3], [-1.01, -0.6, 0.31, 3.9], [-0.68, -0.95, 0.32, 4.4], [-0.24, -1.13, 0.27, 0], [0.76, -0.86, 0.27, 5.6], [0.95, -0.52, 0.19, 0],
  [-0.84, -0.2, 0.19, 0], [0.47, -0.74, 0.16, 0], [0.72, -0.63, 0.19, 1.2], [-0.89, 0.12, 0.17, 0], [-0.88, 0.44, 0.14, 0],
  [-0.6, -0.5, 0.25, 2.6], [-0.2, -0.68, 0.18, 0], [0.13, -0.69, 0.23, 1.9]];
const FUELLUNG = "M-1.1 .3 L-1.2 -.3 L-.9 -.85 L-.3 -1.1 L.45 -1.05 L.85 -.75 L.7 -.7 L.1 -.78 L-.6 -.6 L-.85 -.2 L-.88 .5 L-.98 .6 Z";
const KRINGEL = "M-.62 .3 A.68 .68 0 1 1 .62 .3 A.42 .42 0 0 1 -.16 .24";
const TOLLE = "M-.5 .16 C-.62 -.2 -.36 -.6 .08 -.62 C.5 -.64 .72 -.34 .64 -.06 C.58 .14 .4 .24 .24 .2 L.1 .3 L-.3 .34 Z", TOLLE_RAND = "M-.5 .16 C-.62 -.2 -.36 -.6 .08 -.62 C.5 -.64 .72 -.34 .64 -.06 C.58 .14 .4 .24 .24 .2";
const SCHNECKE = "M.24 .2 C.06 .16 -.04 .02 0 -.14 C.05 -.33 .38 -.33 .42 -.12 C.44 .02 .24 .06 .2 -.06", WELLE = "M-.36 .1 C-.42 -.16 -.24 -.42 .06 -.46 C.3 -.48 .5 -.36 .54 -.18";

/** Wolke aus den ersten n Locken: weite(i) schiebt Locke i nach außen und bläht sie auf (1 = Ruhe). Jede Locke ist ein eigener Pfad, ein gemeinsamer wäre beim Nachziehen viel teurer. */
function wolke(K, n = LOCKEN.length, weite = () => 1) {
  const rund = [], licht = new Path2D(), kringel = new Path2D();
  LOCKEN.slice(0, n).forEach(([x, y, r, dreh], i) => {
    const f = weite(i), u = x * f, v = y * f, q = r * f, g = q * 0.9, lx = u + (K?.li || 0) * q * 0.1;
    rund.push(oval(u, v, q)); licht.moveTo(lx + g, v - q * 0.1); licht.arc(lx, v - q * 0.1, g, 0, 7);
    if (dreh) kringel.addPath(svgPfad(KRINGEL), new DOMMatrix().translate(u, v).rotate(((dreh + f * 5 - 5) * 180) / Math.PI + 90).scale(q * 0.72));
  });
  return { rund, malen() {
    const { c, w, klein } = K; for (const p of rund) kopfLinie(c, p, w * (klein ? 1.24 : 2)); flaeche(c, svgPfad(FUELLUNG), HAAR); for (const p of rund) flaeche(c, p, klein ? HAAR : TIEF);
    if (!klein) { flaeche(c, licht, HAAR); kopfLinie(c, kringel, 0.05, TIEF); }
  } };
}

export default {
  kopf: {
    form: KOPFRUND, wangen: "#f79c86",
    mienen: { ruhe: { oben: 0.03, s: 0.75, bh: 0.3, bt: -0.05, w: 0.95 }, gespannt: { o: 0.42, w: 1.05 }, jubel: { w: 1.6 }, kampf: { schief: 0.4 } },
    augen: { x: 0.3, y: 0.05, rx: 0.285, ry: 0.34 }, braue: { x: 0.32, y: -0.37, l: 0.23, h: 0.085, col: TIEF }, mund: { y: 0.59, b: 0.27, h: 0.42 },
    orte: { kopf: [1.02, -0.72, -0.5], tropfen: [-0.7, -0.02], striche: [1.62, 1.6] },
    umriss: () => wolke().rund,
    vorn(K) { wolke(K).malen(); },
    bewegt(K) {
      const { M, c, w } = K, t = K.ruhig ? 0 : K.t, kummer = Math.max(M.traene, M.v * 0.35), schreck = Math.max(M.striche, Math.min(1, Math.max(0, M.hoch - 1) * 4)), strich = K.klein ? w * 0.62 : w;
      // nur wenn sich die Wolke regt, liegt eine größere über der ruhenden; die Mitte des Ponys bleibt liegen
      const regung = schreck * 0.14 + M.z * 0.06 + M.bogen * 0.1, wild = regung > 0.01 && wolke(K, 13, i => 1 + (i > 7 ? 0.25 : 1) * (schreck * 0.14 + M.z * 0.06 + M.bogen * 0.055 * (1 + Math.sin(t * 11 - i * 0.8))));
      const feder = Math.sin(t * 11 + 0.6) * M.bogen, tolle = new Path2D(), dreh = Math.sin(t * 2.4) * 0.03 + feder * 0.3 + kummer * 0.5 - schreck * 0.12 - M.z * 0.16 + M.wirbel * Math.sin(t * 5) * 0.2;
      const lage = new DOMMatrix().translate(0.2 + kummer * 0.1, -0.94 + kummer * 0.12).rotate(dreh * 180 / Math.PI).scale(1 - feder * 0.07, (1 + feder * 0.16 + schreck * 0.16 - kummer * 0.1 - M.kneif * 0.14) * (K.uhr ? 1 : 0.8));
      tolle.addPath(svgPfad(TOLLE), lage);
      return { rand: wild ? [...wild.rund, tolle] : [tolle], malen() {
        if (wild) wild.malen();
        c.save(); c.transform(lage.a, lage.b, lage.c, lage.d, lage.e, lage.f);
        flaeche(c, svgPfad(TOLLE), HAAR); if (!K.klein) kopfLinie(c, svgPfad(WELLE), 0.06, HELL); kopfLinie(c, svgPfad(TOLLE_RAND), strich); kopfLinie(c, svgPfad(SCHNECKE), strich * 0.85); c.restore();
      } };
    },
    nase({ c, w, gx, klein }) { kopfLinie(c, svgPfad("M.12 .37 Q.2 .43 .28 .37"), w * 0.8); if (!klein) for (const [x, y] of [[-0.56, 0.44], [-0.44, 0.52], [-0.4, 0.39], [0.46, 0.45], [0.56, 0.38]]) flaeche(c, oval(gx + x, y, 0.028), "#d4835a"); },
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
