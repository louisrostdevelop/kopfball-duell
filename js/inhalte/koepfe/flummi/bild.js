// Bouncy: springt mehr, als sie läuft. Pinke Haare, wippender Pferdeschwanz, Kaugummi. Die Blase wächst beim Zuschauen, platzt vor
// Schreck über das ganze Gesicht, hängt schlaff herab, wenn sie traurig ist, und klemmt beim Super zwischen den Zähnen.
import { drin, ell, flaeche, G, glanz, INK, kern, kopfLinie, KOPFRUND, oval, shape, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const HELL = "#ffb3da", KAU = "#ff8bd1", TIEF = "#d63f8c", DUNKEL = "#c4548b";
const klemm = v => Math.max(0, Math.min(1, v));
/** Haltung des Pferdeschwanzes: Startwinkel, Biegung, Gegenschwung der Spitze, Länge. In Ruhe ein wippender Bogen mit kecker Spitze */
const RUHIG = [-2.2, 3.1, 2.3, 1.95], ZOPF = { froh: [-1.65, 2.1, 2.9, 2.3], schreck: [-1.3, 1.15, 2.5, 1.95], kummer: [-2.95, 2.1, -0.3, 1.75], kampf: [-2.5, 0.35, 2.2, 2.05], angst: [-2.35, 2.5, 2.1, 1.75], wirbel: [-1.6, 1.8, -2.4, 2.05] };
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
  // vor Schreck fasert er aus: auf jeder Seite löst sich eine breite Strähne
  const wirr = k.schreck, rand = new Path2D(), locke = (i, f) => { const [px, py, s, c, d] = P[i], [qx, qy, S, C] = P[i + 6], q = d * f * (1 + 0.75 * wirr); if (wirr > 0.1) rand.quadraticCurveTo(px + s * d * f * 1.25, py - c * d * f * 1.25, qx + S * q, qy - C * q); };
  seite(rand, 1, 0, 13); locke(14, 1); seite(rand, 1, wirr > 0.1 ? 19 : 13, N + 1); seite(rand, -1, N, 21); if (wirr > 0.1) { const [px, py, s, c, d] = P[18]; rand.lineTo(px + s * d * -(1 + 0.6 * wirr), py + c * d * (1 + 0.6 * wirr)); } seite(rand, -1, wirr > 0.1 ? 11 : 21, -1);
  rand.closePath();
  // Schattenseite ist die innere Kante der Feder, unabhängig von der Lage
  const hell = seite(seite(new Path2D(), 1, 0, N + 1), -0.5, N, -1); hell.closePath();
  return { rand, hell, licht: seite(new Path2D(), 0.45, 3, 14), straehne: seite(new Path2D(), -0.3, 6, 20) };
}
/** Kaugummi bei geschlossenem Mund: Größe der Blase (0 bis 1,5) und frisch geplatzt (0 bis 1). Beim Zuschauen wächst sie langsam, gespannt und angestrengt steht sie prall */
function kaugummi(K) {
  const { M } = K, offen = Math.max(M.o * 5, M.bogen * 3, M.wirbel * 3, -M.lidT * 3, M.atem * 3), zu = klemm(1 - offen), prall = klemm((M.pup - 1) * 7), fest = klemm(M.kneif);
  const q = K.uhr && !K.ruhig ? (K.t * 0.15 + 0.35) % 1 : 0.62, ruhe = q < 0.25 || q > 0.92 ? 0 : 0.25 + 0.75 * Math.sin((q - 0.25) / 0.67 * Math.PI / 2);
  return { blase: zu * Math.max(ruhe * (1 - klemm(M.tropfen)), prall, fest, klemm(M.tropfen) * 0.55) * (1 + prall * 0.25 + fest * 0.5), platz: q > 0.92 ? zu * (1 - Math.max(prall, fest, klemm(M.tropfen))) * Math.sin((1 - q) / 0.08 * Math.PI / 2) : 0 };
}

export default {
  kopf: {
    form: KOPFRUND,
    mienen: { ruhe: { oben: 0, s: 0.45, bh: 0.45, bt: -0.1, w: 0.75 }, gespannt: { o: 0, w: 0.6, bh: 0.9 }, anstrengung: { o: 0, w: 0.6, z: 0 }, angst: { w: 1 }, jubel: { w: 1.55 }, kampf: { w: 1.35 } },
    augen: { x: 0.31, y: 0, rx: 0.285, ry: 0.35 }, braue: { x: 0.33, y: -0.43, l: 0.22, h: 0.085, col: TIEF }, mund: { y: 0.56, b: 0.28, h: 0.44 },
    orte: { tropfen: [1.02, -0.3], kopf: [1.12, -0.6, -0.3], hoch: [1.3, -0.3, 0.3], atem: [1.26, 0.5] },
    bewegt(K) {
      const z = zopf(K), { c, w } = K;
      return { rand: [z.rand], malen() {
        flaeche(c, z.rand, K.klein ? K.C.hair : DUNKEL); if (!K.klein) { flaeche(c, z.hell, K.C.hair); kopfLinie(c, z.licht, 0.065, HELL); kopfLinie(c, z.straehne, 0.045, TIEF); }
        kopfLinie(c, z.rand, w * (K.klein ? 0.62 : 1));
        for (const [x, y] of [[-0.64, -0.8], [-0.38, -1.02]]) { const p = oval(x, y, 0.15); flaeche(c, p, KAU); kopfLinie(c, p, w * (K.klein ? 0.56 : 0.9)); if (!K.klein) glanz(c, x + K.li * 0.05, y - 0.05, 0.045, 0.035); }
      } };
    },
    vorn(K) {
      const { c } = K;
      teil(K, svgPfad("M-.97 .08 C-1.06 -.7 -.62 -1.06 .04 -1.06 C.66 -1.06 1.04 -.68 .97 -.12 Q.9 -.46 .68 -.7 Q.18 -.5 -.42 -.56 Q-.62 -.34 -.7 .04 Q-.78 -.14 -.74 -.32 Q-.9 -.14 -.97 .08 Z"), K.C.hair, 1, 0.09, 0.22, 0.05);
      if (K.klein) return;
      kopfLinie(c, svgPfad(K.li < 0 ? "M-.64 -.66 Q-.32 -.9 .12 -.88" : "M.72 -.74 Q.44 -.92 .04 -.88"), 0.07, HELL);
      for (const [x, y] of [[-0.36, 0.3], [-0.26, 0.37], [0.66, 0.3], [0.57, 0.37]]) flaeche(c, oval(x, y, 0.024), "#e58a78");
    },
    nase(K) { // geplatzt: ein klebriger Fladen von der Nase bis zum Kinn, der Mund liegt darauf
      const { c, M, w, gx } = K, k = Math.max(klemm(M.hoch * (1 - M.bogen)), kaugummi(K).platz * 0.6);
      if (k > 0.05) {
        c.save(); c.translate(gx, 0.6); c.scale(k, k);
        const p = svgPfad("M-.12 -.27 Q-.02 -.36 .1 -.27 Q.24 -.35 .36 -.24 Q.46 -.14 .41 -.06 Q.6 -.1 .6 .03 Q.58 .14 .44 .12 Q.5 .3 .34 .31 Q.22 .29 .17 .32 Q.12 .42 0 .41 Q-.12 .42 -.16 .31 Q-.24 .27 -.32 .32 Q-.48 .32 -.46 .16 Q-.64 .16 -.62 .02 Q-.58 -.08 -.45 -.04 Q-.5 -.2 -.36 -.25 Q-.22 -.31 -.12 -.27 Z");
        flaeche(c, p, TIEF); drin(c, p, () => { c.translate(K.li * 0.035, -0.045); flaeche(c, p, KAU); c.translate(-K.li * 0.035, 0.045); }); kopfLinie(c, p, w * 0.9);
        if (!K.klein) { glanz(c, K.li * 0.32, -0.15, 0.08, 0.045, -K.li * 0.5, 0.95); glanz(c, K.li * 0.5, 0.02, 0.035, 0.028); } c.restore();
      }
      else kopfLinie(c, svgPfad("M.13 .33 Q.2 .38 .26 .33"), w * 0.7);
    },
    ueber(K) {
      const { c, M, w, gx } = K, froh = klemm(M.bogen), biss = klemm(M.lidT) * (1 - klemm(M.kneif)), b = kaugummi(K).blase, kummer = klemm(-M.lidT * 1.25), platz = klemm(M.hoch * (1 - M.bogen));
      if (kummer > 0.05) { c.save(); c.translate(gx + 0.17, 0.54); c.scale(0.6 + 0.4 * kummer, kummer); const p = svgPfad("M-.09 0 Q-.05 .12 -.11 .2 Q-.15 .38 0 .39 Q.15 .38 .11 .2 Q.05 .12 .09 0 Q0 -.06 -.09 0 Z"); flaeche(c, p, KAU); kopfLinie(c, p, w * 0.8); if (!K.klein) glanz(c, K.li * 0.045, 0.24, 0.03, 0.05); c.restore(); }   // die Blase ist schlaff
      if (platz > 0.4 && K.fein) { const y = 0.6 - M.hoch * 0.1; kopfLinie(c, new Path2D(`M${gx + 0.07} ${y - 0.1} Q${gx + 0.02} ${y + 0.06} ${gx + 0.09} ${y + 0.2}`), 0.045 * platz, KAU); }   // Faden im offenen Mund
      if (froh > 0.5) { const p = oval(gx + 0.06, 0.7, 0.14 * froh, 0.1 * froh); flaeche(c, p, KAU); kopfLinie(c, p, w * 0.7); }   // liegt auf der Zunge
      if (biss > 0.3) { c.save(); c.translate(gx + 0.2, 0.62); c.scale(biss, biss); const p = svgPfad("M-.13 -.05 Q-.02 -.13 .1 -.07 Q.2 -.02 .15 .08 Q.18 .27 .08 .27 Q-.01 .27 0 .13 Q-.14 .12 -.13 -.05 Z"); flaeche(c, p, KAU); kopfLinie(c, p, w * 0.8); glanz(c, 0.02 + K.li * 0.05, -0.01, 0.035, 0.03); c.restore(); }
      if (b < 0.06) return;
      const r = 0.3 * b, x = gx + 0.1 + r * 0.45, y = 0.55 + r * 0.1, p = oval(x, y, r); flaeche(c, p, "rgba(255,139,209,.93)"); kopfLinie(c, p, w * 0.95);
      if (!K.klein) { glanz(c, x + K.li * r * 0.4, y - r * 0.42, r * 0.24, r * 0.17, K.li * 0.6, 0.95); }
    },
  },
  // Flummi: Nachbilder in Bonbonfarben und Aufprallringe am Boden
  spur(c, o) {
    stuecke(c, o.B, 4, (p, k) => { shape(c, ell(p.x, p.y, o.r * (1.05 - k * 0.5)), ["#ff8bd1", "#8be8ff", "#ffe14d"][Math.floor(p.id / 4) % 3], INK, 4); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(p.x - 6, p.y - 7, o.r * 0.22, 0, TAU); c.fill(); });
    o.B.forEach((p, i) => { const v = o.B[i - 1], n = o.B[i + 1]; if (!v || !n || p.y < G - o.r * 2.2 || p.y < v.y || p.y < n.y) return; c.globalAlpha = 1 - p.u; for (const [lw, col] of [[11, INK], [6, "#ff8bd1"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.ellipse(p.x, G - 2, 24 + p.u * 90, 6 + p.u * 14, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; });
    kern(c, o, "#ffe3f4");
  },
};
