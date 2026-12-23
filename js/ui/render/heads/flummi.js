// Bouncy: springt mehr, als sie läuft. Pinke Haare, wippender Pferdeschwanz, Kaugummi. Die Blase wächst beim Zuschauen, platzt vor
// Schreck über das ganze Gesicht, zieht Fäden, wenn sie traurig ist, und klemmt beim Super zwischen den Zähnen.
import { flaeche, glanz, linie, oval, pf, teil } from "../gesicht.js";

const HELL = "#ffb3da", KAU = "#ff8bd1", TIEF = "#d63f8c", DUNKEL = "#c4548b";
const klemm = v => Math.max(0, Math.min(1, v));
/** Haltung des Pferdeschwanzes: Startwinkel, Biegung, Gegenschwung der Spitze, Länge. In Ruhe ein wippender Bogen mit kecker Spitze */
const RUHIG = [-2.2, 3.1, 2.3, 1.95], ZOPF = { froh: [-1.65, 2.1, 2.9, 2.3], schreck: [-1.75, 0.7, 0, 1.9], kummer: [-2.95, 2.1, -0.3, 1.75], kampf: [-2.5, 0.35, 2.2, 2.05], angst: [-2.45, 2.7, 0.4, 1.35], wirbel: [-1.6, 1.8, -2.4, 2.05] };
function zopf(K) {
  const { M, t } = K, k = { angst: klemm(M.tropfen), wirbel: klemm(M.wirbel), kampf: klemm(Math.max(M.lidT, M.kneif)), froh: klemm(M.bogen), schreck: klemm(M.hoch * (1 - M.bogen)), kummer: klemm(-M.lidT * 1.25) }, N = 28;
  const feder = K.ruhig ? 0 : Math.sin(t * 3.4) * 0.13 + Math.sin(t * 11) * 0.22 * k.froh + Math.sin(t * 17) * 0.1 * (k.angst + k.kampf);
  let [a, biegung, schwung, L] = RUHIG.map((v, i) => { let q = v; for (const n in k) q += (ZOPF[n][i] - v) * k[n]; return q; }), x = -0.5, y = -0.9;
  a += feder * 0.35; biegung += feder;
  const x0 = x, y0 = y, P = []; for (let i = 0; i <= N; i++) { const u = i / N; P.push([x, y, Math.sin(a), Math.cos(a), 0.29 * Math.pow(Math.sin(Math.PI * (0.2 + u * 0.8)), 0.9)]); a -= (biegung * (u < 0.62 ? 1.6 : 0) - schwung * (u < 0.62 ? 0 : 2.6)) / N; x += Math.cos(a) * L / N; y += Math.sin(a) * L / N; }
  if (!K.spiel) { // Symbole und Anzeige: der Zopf schrumpft so weit, dass er samt Rand ins Bild passt
    const f = Math.min(1, ...P.map(([px, py, , , d]) => Math.min(0.84 / Math.max(0.01, x0 - px + d), 0.62 / Math.max(0.01, y0 - py + d * 0.5))));
    for (const p of P) { p[0] = x0 + (p[0] - x0) * f; p[1] = y0 + (p[1] - y0) * f; p[4] *= 0.4 + 0.6 * f; }
  }
  const seite = (p, f, von, bis) => { for (let i = von; i !== bis; i += Math.sign(bis - von)) { const [px, py, s, c, d] = P[i]; p.lineTo(px + s * d * f, py - c * d * f); } return p; };
  const rand = seite(seite(new Path2D(), 1, 0, N + 1), -1, N, -1); rand.closePath();
  // Schattenseite ist die innere Kante der Feder, unabhängig von der Lage
  const hell = seite(seite(new Path2D(), 1, 0, N + 1), -0.5, N, -1); hell.closePath();
  return { rand, hell, licht: seite(new Path2D(), 0.45, 3, 14), straehne: seite(new Path2D(), -0.3, 6, 20) };
}
/** Kaugummi bei geschlossenem Mund: Größe der Blase (0 bis 1,5) und frisch geplatzt (0 bis 1). Beim Zuschauen wächst sie langsam, gespannt und angestrengt steht sie prall */
function kaugummi(K) {
  const { M } = K, offen = Math.max(M.o * 5, M.bogen * 3, M.wirbel * 3, -M.lidT * 3, M.atem * 3, M.tropfen * 2), zu = klemm(1 - offen), prall = klemm((M.pup - 1) * 7), fest = klemm(M.kneif);
  const q = K.uhr && !K.ruhig ? (K.t * 0.15 + 0.35) % 1 : 0.62, ruhe = q < 0.25 || q > 0.92 ? 0 : 0.25 + 0.75 * Math.sin((q - 0.25) / 0.67 * Math.PI / 2);
  return { blase: zu * Math.max(ruhe, prall, fest) * (1 + prall * 0.25 + fest * 0.5), platz: q > 0.92 ? zu * (1 - Math.max(prall, fest)) * Math.sin((1 - q) / 0.08 * Math.PI / 2) : 0 };
}

export default {
  form: "M0 -.957 A.957 .957 0 1 1 0 .957 A.957 .957 0 1 1 0 -.957 Z",
  mienen: { ruhe: { oben: 0, s: 0.45, bh: 0.45, bt: -0.1, w: 0.75 }, gespannt: { o: 0, w: 0.6, bh: 0.9 }, anstrengung: { o: 0, w: 0.6, z: 0 }, angst: { w: 1 }, jubel: { w: 1.55 }, kampf: { w: 1.35 } },
  augen: { x: 0.31, y: 0, rx: 0.285, ry: 0.35 }, braue: { x: 0.33, y: -0.43, l: 0.22, h: 0.085, col: TIEF }, mund: { y: 0.56, b: 0.28, h: 0.44 },
  orte: { kopf: [1.12, -0.6, -0.3], hoch: [1.3, -0.3, 0.3], atem: [1.26, 0.5] },
  bewegt(K) {
    const z = zopf(K), { c, w } = K;
    return { rand: [z.rand], malen() {
      flaeche(c, z.rand, K.klein ? K.C.hair : DUNKEL); if (!K.klein) { flaeche(c, z.hell, K.C.hair); linie(c, z.licht, 0.065, HELL); linie(c, z.straehne, 0.045, TIEF); }
      linie(c, z.rand, w * (K.klein ? 0.62 : 1));
      for (const [x, y] of [[-0.64, -0.8], [-0.38, -1.02]]) { const p = oval(x, y, 0.15); flaeche(c, p, KAU); linie(c, p, w * (K.klein ? 0.56 : 0.9)); if (!K.klein) glanz(c, x + K.li * 0.05, y - 0.05, 0.045, 0.035); }
    } };
  },
  vorn(K) {
    const { c } = K;
    teil(K, pf("M-.97 .08 C-1.06 -.7 -.62 -1.06 .04 -1.06 C.66 -1.06 1.04 -.68 .97 -.12 Q.9 -.46 .68 -.7 Q.18 -.5 -.42 -.56 Q-.62 -.34 -.7 .04 Q-.78 -.14 -.74 -.32 Q-.9 -.14 -.97 .08 Z"), K.C.hair, 1, 0.09, 0.22, 0.05);
    if (K.klein) return;
    linie(c, pf(K.li < 0 ? "M-.64 -.66 Q-.32 -.9 .12 -.88" : "M.72 -.74 Q.44 -.92 .04 -.88"), 0.07, HELL);
    for (const [x, y] of [[-0.36, 0.3], [-0.26, 0.37], [0.66, 0.3], [0.57, 0.37]]) flaeche(c, oval(x, y, 0.024), "#e58a78");
  },
  nase(K) { // geplatzt: Fetzen auf Nase und Wangen, mit Fäden verbunden
    const { c, M, w, gx } = K, k = Math.max(klemm(M.hoch * (1 - M.bogen)), kaugummi(K).platz * 0.6);
    if (k > 0.05) {
      c.save(); c.translate(gx + 0.05, 0.35); c.scale(k, k); const faden = pf("M-.02 0 Q-.26 .06 -.44 .2 M.06 .02 Q.3 .04 .46 .18");
      linie(c, faden, 0.06 + w * 1.4); const p = pf("M-.16 -.02 Q-.2 -.15 -.06 -.13 Q.03 -.24 .11 -.12 Q.24 -.12 .19 0 Q.27 .12 .12 .1 Q.06 .2 -.02 .1 Q-.16 .13 -.16 -.02 Z M-.62 .2 Q-.66 .08 -.52 .1 Q-.42 .02 -.37 .13 Q-.25 .16 -.33 .25 Q-.32 .38 -.45 .33 Q-.58 .4 -.57 .28 Q-.66 .28 -.62 .2 Z M.4 .1 Q.44 -.02 .53 .06 Q.66 .08 .6 .19 Q.62 .33 .5 .29 Q.45 .42 .41 .29 Q.3 .28 .36 .19 Q.32 .12 .4 .1 Z");
      linie(c, p, w * 1.5); linie(c, faden, 0.06, KAU); flaeche(c, p, KAU); glanz(c, K.li * 0.06 + 0.02, -0.06, 0.05, 0.03); c.restore();
    }
    else linie(c, pf("M.13 .33 Q.2 .38 .26 .33"), w * 0.7);
  },
  ueber(K) {
    const { c, M, w, gx } = K, froh = klemm(M.bogen), biss = klemm(M.lidT) * (1 - klemm(M.kneif)), b = kaugummi(K).blase, kummer = klemm(-M.lidT * 1.25);
    if (kummer > 0.05) { const x = gx + 0.12, y = 0.62 + 0.22 * kummer; linie(c, pf(`M${x.toFixed(2)} .55 L${x.toFixed(2)} ${y.toFixed(2)}`), 0.05, KAU); const p = oval(x, y + 0.05, 0.075, 0.09); flaeche(c, p, KAU); linie(c, p, w * 0.7); }
    if (froh > 0.5) { const p = oval(gx + 0.06, 0.7, 0.14 * froh, 0.1 * froh); flaeche(c, p, KAU); linie(c, p, w * 0.7); }   // liegt auf der Zunge
    if (biss > 0.3) { c.save(); c.translate(gx + 0.2, 0.62); c.scale(biss, biss); const p = pf("M-.13 -.05 Q-.02 -.13 .1 -.07 Q.2 -.02 .15 .08 Q.18 .27 .08 .27 Q-.01 .27 0 .13 Q-.14 .12 -.13 -.05 Z"); flaeche(c, p, KAU); linie(c, p, w * 0.8); glanz(c, 0.02 + K.li * 0.05, -0.01, 0.035, 0.03); c.restore(); }
    if (b < 0.06) return;
    const r = 0.3 * b, x = gx + 0.1 + r * 0.45, y = 0.55 + r * 0.1, p = oval(x, y, r); flaeche(c, p, "rgba(255,139,209,.93)"); linie(c, p, w * 0.95);
    if (!K.klein) { glanz(c, x + K.li * r * 0.4, y - r * 0.42, r * 0.24, r * 0.17, K.li * 0.6, 0.95); }
  },
};
