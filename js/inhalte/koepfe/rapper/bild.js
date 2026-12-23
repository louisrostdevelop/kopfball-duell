// Rapper: Snapback mit flachem Schirm, Bart, Schlitze in der Braue, Goldzähne, dicke Goldkette. Kappe und Anhänger spielen mit: die
// Kappe hüpft vor Schreck, sitzt beim Jubel lässig im Nacken und rutscht nach einem Gegentor in die Stirn.
import { ballScheibe, brauen, drin, flaeche, flamme, INK, kern, KOPFRUND, linie, oval, poly, shape, star, stuecke, svgPfad, teil } from "../../zeichnen.js";

const KAPPE = "#282b40", SCHATTEN = "#1a1c2c", SCHIRM = "#1f2133", NAHT = "#5d648f", BART = "#1a1210", BRAUE = { x: 0.32, y: -0.27, l: 0.27, h: 0.11, col: BART, kante: "#c98d62" };
const KRONE = "M-1.03 -.28 Q-1.12 -1.1 -.42 -1.3 Q.46 -1.5 .82 -1.14 Q1.02 -.88 1 -.42 Q0 -.62 -1.03 -.28 Z", KETTE = "M-.8 .68 Q0 1.5 .84 .66", STEIN = "M-1.02 .2 L-.9 .33 L-1.02 .48 L-1.14 .33 Z";
const STERN = "M.42 -1.17 L.47 -1.03 L.62 -1.02 L.51 -.93 L.54 -.78 L.42 -.86 L.3 -.78 L.33 -.93 L.22 -1.02 L.37 -1.03 Z";
const OHR = "M-.86 -.06 Q-1.18 -.2 -1.16 .1 Q-1.12 .38 -.88 .32 Z", FUNKE = "M0 -.17 Q.02 -.02 .15 0 Q.02 .02 0 .17 Q-.02 .02 -.15 0 Q-.02 -.02 0 -.17 Z";
/** Lage der Kappe als Matrix (Drehung um die Stirn) und wie weit der Schirm nach oben zeigt */
function kappe(K) {
  const { M } = K, a = (K.ruhig ? 0 : Math.sin(K.t * 3) * 0.012) - 0.13 * M.bogen + 0.05 * M.z * (1 - M.bogen) + (0.06 + (K.ruhig ? 0 : Math.sin(K.t * 4) * 0.04)) * M.wirbel, dy = -0.2 * Math.max(0, M.hoch - M.bogen) + 0.07 * Math.max(0, -M.s) * (1 - Math.min(1, M.hoch)) * (1 - M.v) - 0.03 * M.bogen + (K.ruhig ? 0 : Math.sin(K.t * 19) * 0.016 * M.tropfen);
  const cos = Math.cos(a), sin = Math.sin(a), auf = 0.3 * M.bogen + 0.08 * M.hoch;
  const schirm = new Path2D(`M.1 -.68 Q.9 ${-0.85 - auf * 0.4} 1.56 ${-0.7 - auf} Q1.72 ${-0.6 - auf} 1.58 ${-0.48 - auf} Q.9 ${-0.58 - auf * 0.3} .04 -.42 Z`);
  return { m: { a: cos, b: sin, c: -sin, d: cos, e: -0.4 * sin, f: dy + 0.4 * (cos - 1) }, schirm };
}
const mit = (p, m) => { const q = new Path2D(); q.addPath(p, m); return q; };
/** Anhänger pendelt an der Kette */
const pendel = K => 0.05 + (K.ruhig ? 0 : Math.sin(K.t * 3) * 0.035 + Math.sin(K.t * 8) * 0.09 * K.M.bogen);

export default {
  kopf: {
    form: KOPFRUND, wangen: false,
    mienen: {
      ruhe: { oben: 0.24, s: 0.5, schief: 0.7, w: 0.95, o: 0.42, z: 1, ba: 0.5, bh: -0.1 }, gespannt: { oben: 0.1, z: 1, o: 0.5 }, angst: { z: 0, ba: 0 }, traurig: { z: 0, o: 0, traene: 0, ba: 0 }, jubel: { z: 0.6, w: 1.45, bh: 0.3 },
      kampf: { w: 1.45, o: 0.68 }, erleichtert: { z: 1, o: 0.45 }, pfosten: { z: 0 }, schreck: { z: 0 }, benommen: { z: 0, o: 0 },
    },
    augen: { x: 0.3, y: 0.06, rx: 0.28, ry: 0.3 }, mund: { y: 0.55, b: 0.28, h: 0.42, zahn: "#ffcf3a" },
    umriss: () => [svgPfad(OHR), svgPfad(STEIN), [svgPfad(KETTE), 0.2]],
    bewegt(K) {
      const { c, w } = K, { m, schirm } = kappe(K), krone = svgPfad(KRONE), x = pendel(K), scheibe = oval(x, 1.24, 0.2);
      return { rand: [mit(krone, m), mit(schirm, m), scheibe], malen() {
        flaeche(c, scheibe, K.C.acc); linie(c, scheibe, w * (K.klein ? 0.55 : 0.85));
        if (!K.klein) { c.save(); c.translate(x, 1.24); c.scale(-K.li, 1); linie(c, svgPfad("M.07 -.06 Q.03 -.1 -.02 -.09 Q-.09 -.07 -.06 -.02 Q-.02 .01 .03 .01 Q.09 .05 .04 .09 Q-.02 .11 -.07 .07 M0 -.14 L0 .14"), 0.04, "#8a5a00"); c.restore(); }
        c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
        const strich = w * (K.klein ? 0.62 : 1);
        flaeche(c, krone, K.klein ? KAPPE : SCHATTEN); if (!K.klein) { c.save(); c.translate(K.li * 0.07, -0.05); c.scale(0.92, 0.94); flaeche(c, krone, KAPPE); c.restore(); }
        linie(c, krone, strich);
        if (!K.klein) { linie(c, svgPfad("M-.1 -1.34 Q-.52 -.96 -.48 -.5"), 0.045, NAHT); linie(c, svgPfad("M-.94 -.5 Q-.76 -.6 -.62 -.62"), 0.045, NAHT); const knopf = oval(-0.06, -1.39, 0.1, 0.055); flaeche(c, knopf, KAPPE); linie(c, knopf, w * 0.8); }
        flaeche(c, schirm, SCHIRM); linie(c, schirm, strich); if (!K.klein) linie(c, svgPfad("M.3 -.62 Q.6 -.68 .92 -.69"), 0.04, NAHT);
        flaeche(c, svgPfad(STERN), K.C.acc); linie(c, svgPfad(STERN), w * (K.klein ? 0.45 : 0.7)); c.restore();
      } };
    },
    hinten(K) { teil(K, svgPfad(OHR), K.C.skin, 1, 0.08); },
    vorn(K) {
      const { c, w } = K, kette = svgPfad(KETTE);
      drin(c, svgPfad(KOPFRUND), () => { c.globalAlpha = 0.34; flaeche(c, svgPfad("M-1 -.1 L-.82 -.1 Q-.78 .42 -.4 .42 Q.15 .22 .62 .42 Q.86 .42 .9 -.1 L1 -.1 L1 1 L-1 1 Z"), BART); c.globalAlpha = 1; });
      teil(K, svgPfad("M-.94 .06 Q-1 -.6 -.6 -.92 L.8 -.92 Q.98 -.5 .94 -.1 L.8 -.36 Q0 -.62 -.76 -.32 L-.8 .04 Z"), BART, 1, 0.1);
      teil(K, svgPfad(STEIN), "#dff8ff", 0.8, 0.05, 0.2);
      linie(c, kette, 0.2 + w * 1.6); linie(c, kette, 0.2, K.C.acc);
      if (!K.klein) { c.save(); c.lineCap = "butt"; c.setLineDash([0.035, 0.125]); linie(c, kette, 0.2, "#a86c00"); c.translate(0, -0.05); c.setLineDash([0, 0.075, 0.05, 0.035]); linie(c, kette, 0.045, "#fff3b0"); c.restore(); }
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); linie(c, svgPfad("M-.07 .33 Q.02 .41 .11 .33"), w * 0.75); c.restore(); },
    ueber(K) { // Schnurrbart und Kinnbart gehen mit dem Mund, das Gold blitzt
      const { c, M, gx } = K, oben = 0.43 - M.hoch * 0.13 - M.s * 0.015, unten = 0.79 + M.o * 0.07 - M.hoch * 0.03;
      c.save(); c.translate(gx, oben); linie(c, svgPfad("M-.25 .06 Q-.14 -.02 0 .02 Q.14 -.02 .25 .06"), 0.07, BART); c.translate(0, unten - oben); flaeche(c, svgPfad("M-.15 0 Q0 .05 .15 0 L.1 .15 Q0 .22 -.1 .15 Z"), BART); c.restore();
      if (K.klein || M.z < 0.5 || M.o < 0.3) return;
      const g = 0.75 + (K.ruhig ? 0.25 : 0.35 * Math.sin(K.t * 3.4)), p = svgPfad(FUNKE); c.save(); c.translate(gx + 0.2, 0.58 - M.hoch * 0.1); c.scale(g, g); linie(c, p, 0.07); flaeche(c, p, "#fff"); c.restore();
    },
    gesicht: {
      brauen(K) {
        const { c, M } = K; brauen(K, BRAUE); if (K.klein) return;
        c.save(); c.translate(K.gx + BRAUE.x, BRAUE.y - M.bh * 0.12 - M.hoch * 0.02 - M.ba * 0.13); c.rotate(-M.bt * 0.42); linie(c, svgPfad("M.02 -.12 L.07 .1 M.12 -.12 L.17 .1"), 0.045, "#c98d62"); c.restore();
      },
    },
  },
  // Flex-Ball: Goldband, Glitzersterne und Diamanten
  spur(c, o) {
    flamme(c, o.B, o.r, [["#e0a200", 1.15, 0.95], ["#ffd23f", 0.8, 0.85], ["#fffbe0", 0.35, 0.7]], o.t, 0, 0);
    stuecke(c, o.B, 4, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 96, y = p.y + p.ny * (z - 0.5) * 96 + k * 18; if (p.id % 8) shape(c, star(x, y, 7, 23 * (0.75 + 0.25 * Math.sin(o.t * 12 + p.id)), 4, 0), "#fff", INK, 3); else { shape(c, poly([[x - 18, y - 6], [x - 10, y - 16], [x + 10, y - 16], [x + 18, y - 6], [x, y + 17]]), "#8ef3ff", INK, 4); c.fillStyle = "#fff"; c.beginPath(); poly([[x - 7, y - 4], [x - 4, y - 10], [x + 2, y - 10], [x - 1, y - 4]])(c); c.fill(); } });
    kern(c, o, "#fffbe0", 1.32);
  },
  // Der Ball glänzt in Gold
  kleid(c, r, b) {
    c.rotate(b.a || 0); ballScheibe(c, r, "#fff3a0", "#e0a800");
    c.strokeStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.arc(-r * 0.2, -r * 0.2, r * 0.45, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
  },
};
