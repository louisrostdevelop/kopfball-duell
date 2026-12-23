// Bouncy: springt mehr, als sie läuft. Pinke Haare, Pferdeschwanz wie eine Sprungfeder, Kaugummi. Die Blase wächst beim Zuschauen,
// platzt vor Schreck und zieht Fäden, wenn sie traurig ist.
import { flaeche, glanz, linie, oval, pf, teil } from "../gesicht.js";

const HELL = "#ffb3da", KAU = "#ff8bd1", TIEF = "#d63f8c", DUNKEL = "#c4548b";
const klemm = v => Math.max(0, Math.min(1, v));
/** Pferdeschwanz: Band entlang einer eingerollten Bahn; Freude und Schreck strecken die Feder, Kummer lässt sie hängen */
function zopf(K) {
  const { M, t } = K, froh = klemm(M.bogen), schreck = klemm(M.hoch * (1 - M.bogen)), kummer = klemm(-M.lidT * 1.25), N = 28, L = 2.45 - 0.5 * kummer - 0.45 * schreck - 0.3 * froh;
  const feder = K.ruhig ? 0 : Math.sin(t * 3.4) * 0.13 + Math.sin(t * 11) * 0.3 * froh + Math.sin(t * 17) * 0.12 * M.tropfen, bogen = 6.9 - 3.4 * froh - 5.7 * schreck - 4.4 * kummer + feder + M.wirbel * 1.2;
  let a = -2.15 + 0.1 * froh + 0.4 * schreck - 0.75 * kummer + feder * 0.35, x = -0.52, y = -0.9;
  const P = []; for (let i = 0; i <= N; i++) { const u = i / N; P.push([x, y, Math.sin(a), Math.cos(a), 0.29 * Math.pow(Math.sin(Math.PI * (0.2 + u * 0.8)), 0.9)]); a -= bogen / N * (0.35 + 1.3 * u); x += Math.cos(a) * L / N; y += Math.sin(a) * L / N; }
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
  bewegt(K) {
    const z = zopf(K), { c, w } = K;
    return { rand: [z.rand], malen() {
      flaeche(c, z.rand, K.klein ? K.C.hair : DUNKEL); if (!K.klein) { flaeche(c, z.hell, K.C.hair); linie(c, z.licht, 0.065, HELL); linie(c, z.straehne, 0.045, TIEF); }
      linie(c, z.rand, w * (K.klein ? 0.62 : 1));
      for (const [x, y] of [[-0.7, -0.76], [-0.44, -1]]) { const p = oval(x, y, 0.15); flaeche(c, p, KAU); linie(c, p, w * (K.klein ? 0.56 : 0.9)); if (!K.klein) glanz(c, x + K.li * 0.05, y - 0.05, 0.045, 0.035); }
    } };
  },
  vorn(K) {
    const { c } = K;
    teil(K, pf("M-.97 .08 C-1.06 -.7 -.62 -1.06 .04 -1.06 C.66 -1.06 1.04 -.68 .97 -.12 Q.9 -.46 .68 -.7 Q.18 -.5 -.42 -.56 Q-.62 -.34 -.7 .04 Q-.78 -.14 -.74 -.32 Q-.9 -.14 -.97 .08 Z"), K.C.hair, 1, 0.09, 0.22, 0.05);
    if (K.klein) return;
    linie(c, pf(K.li < 0 ? "M-.64 -.66 Q-.32 -.9 .12 -.88" : "M.72 -.74 Q.44 -.92 .04 -.88"), 0.07, HELL);
    for (const [x, y] of [[-0.36, 0.3], [-0.26, 0.37], [0.66, 0.3], [0.57, 0.37]]) flaeche(c, oval(x, y, 0.024), "#e58a78");
  },
  nase(K) { // geplatzt: Kaugummi klebt rund um den Mund
    const { c, M, w, gx } = K, k = Math.max(klemm(M.hoch * (1 - M.bogen)), kaugummi(K).platz * 0.6);
    if (k > 0.05) { c.save(); c.translate(gx + 0.02, 0.56); c.scale(k, k); const p = pf("M-.4 -.2 Q-.34 -.34 -.2 -.26 Q-.06 -.42 .08 -.28 Q.3 -.4 .34 -.2 Q.5 -.12 .42 .04 Q.5 .24 .3 .26 Q.18 .42 0 .33 Q-.2 .42 -.3 .26 Q-.52 .22 -.43 .02 Q-.5 -.1 -.4 -.2 Z"); flaeche(c, p, KAU); linie(c, p, w * 0.8); glanz(c, K.li * 0.26, -0.2, 0.06, 0.035); c.restore(); }
    else linie(c, pf("M.13 .33 Q.2 .38 .26 .33"), w * 0.7);
  },
  ueber(K) {
    const { c, M, w, gx } = K, b = kaugummi(K).blase, kummer = klemm(-M.lidT * 1.25);
    if (kummer > 0.05) { const x = gx + 0.12, y = 0.62 + 0.22 * kummer; linie(c, pf(`M${x.toFixed(2)} .55 L${x.toFixed(2)} ${y.toFixed(2)}`), 0.05, KAU); const p = oval(x, y + 0.05, 0.075, 0.09); flaeche(c, p, KAU); linie(c, p, w * 0.7); }
    if (b < 0.06) return;
    const r = 0.3 * b, x = gx + 0.1 + r * 0.45, y = 0.55 + r * 0.1, p = oval(x, y, r); flaeche(c, p, "rgba(255,139,209,.93)"); linie(c, p, w * 0.95);
    if (!K.klein) { glanz(c, x + K.li * r * 0.4, y - r * 0.42, r * 0.24, r * 0.17, K.li * 0.6, 0.95); }
  },
};
