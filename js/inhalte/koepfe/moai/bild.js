// Stonehead: uralter Steinkopf. Durchgehende Steinbraue, lange kantige Nase, schmaler gerader Mund, kleine Augen in dunklen Höhlen.
// Der Witz: er verzieht keine Miene, bis etwas Großes passiert. Dann bewegt sich der Stein und bröselt.
import { ballScheibe, drin, flaeche, G, gedreht, INK, kern, kopfAuge, kopfLinie, oval, poly, shade, shape, stuecke, svgPfad, teil, warnkreis, wolke } from "../../zeichnen.js";

const FORM = "M-.72 -.68 L-.4 -.9 L.04 -.97 L.46 -.89 L.75 -.64 L.86 -.24 L.86 .16 L.95 .7 L.82 .98 L-.8 .98 L-.94 .7 L-.86 .14 L-.86 -.26 Z";
const LICHT = "#e9efe2";

export default {
  kopf: {
    form: FORM, wangen: false, augen: { x: 0.35, y: -0.04, rx: 0.17, ry: 0.16 },
    mienen: {
      ruhe: { oben: 0.14, bt: 0, bh: 0, s: 0, w: 1.05 }, jubel: { o: 0.7, w: 1.25, bh: 0.9 }, kampf: { w: 1.25, bt: 0.9, o: 0.4 }, traurig: { bt: -0.9, traene: 0 }, schreck: { bh: 1.3 }, pfosten: { bh: 1.2, o: 0.95 },
      gespannt: { auge: 1.22, ba: 1.3, bh: 0.1, bt: 0, s: 0.75, o: 0 }, angst: { auge: 1.2, pup: 0.6, bh: 0.75, bt: -0.7, s: -0.9, w: 0.7, v: 0 }, anstrengung: { bt: 0.9, o: 0.36, w: 1.1 }, benommen: { o: 0.36 },
    },
    bewegt(K) { // Blüte im Moos
      const { c, w } = K;
      return { malen() {
        c.save(); c.translate(-0.5, -0.86); c.scale(0.85, 0.85); c.rotate(K.ruhig ? 0 : Math.sin(K.t * 2) * 0.12);
        const b = new Path2D(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; b.moveTo(Math.cos(a) * 0.1 + 0.085, Math.sin(a) * 0.1); b.arc(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.085, 0, 7); }
        kopfLinie(c, b, w * 1.4); flaeche(c, b, "#ff9ac2"); flaeche(c, oval(0, 0, 0.065), "#ffe14d"); c.restore();
      } };
    },
    vorn(K) {
      const { c, w } = K, g = K.C.skin;
      drin(c, svgPfad(FORM), () => { // gemeißelte Flächen
        flaeche(c, svgPfad("M-.72 -.68 L-.4 -.9 L.04 -.97 L.46 -.89 L.75 -.64 L.86 -.3 L.62 -.66 L.2 -.76 L-.36 -.72 L-.86 -.3 Z"), shade(g, 0.2));
        flaeche(c, svgPfad(K.li < 0 ? "M.5 .62 L.95 .66 L.82 .98 L.34 .98 Z" : "M-.46 .6 L-.92 .68 L-.76 .98 L-.3 .98 Z"), shade(g, -0.34));
        if (!K.klein) { kopfLinie(c, svgPfad("M-.72 .16 L-.58 .3 L-.66 .48 L-.54 .6"), w * 0.65, shade(g, -0.5)); for (const [x, y, a, b] of [[0.7, 0.3, 0.07, 0.05], [-0.3, 0.86, 0.08, 0.045], [0.62, -0.76, 0.07, 0.04]]) flaeche(c, oval(x, y, a, b), shade(g, -0.24)); }
      });
      kopfLinie(c, svgPfad(FORM), w);
      for (const s of [-1, 1]) flaeche(c, svgPfad(s < 0 ? "M-.52 -.3 L.02 -.3 L-.02 .1 L-.16 .2 L-.46 .12 Z" : "M.3 -.3 L.8 -.3 L.76 .12 L.5 .2 L.34 .1 Z"), "#3c4147");
      // Moos
      teil(K, svgPfad("M-.84 -.42 Q-.92 -.72 -.6 -.86 Q-.3 -1.06 .12 -1.02 Q.16 -.86 .02 -.86 Q-.06 -.72 -.2 -.8 Q-.28 -.64 -.42 -.72 Q-.5 -.52 -.62 -.58 Q-.72 -.36 -.84 -.42 Z"), "#6cc04a", 0.85, 0.07);
    },
    gesicht: {
      augen(K) { for (const s of [-1, 1]) kopfAuge(K, { x: K.gx + s * 0.35, y: -0.03, rx: K.klein ? 0.2 : 0.165, ry: K.klein ? 0.2 : 0.155, s, weiss: LICHT, lid: "#5d625e", strich: LICHT }); },
      mund(K) {
        const { c, M, w, gx } = K, g = K.C.skin, b = 0.34 * (0.8 + M.w * 0.2), y = 0.65 - M.hoch * 0.04, bogen = M.s * 0.11, auf = Math.min(0.24, M.o * 0.3);
        // kantig: der Kiefer öffnet sich wie eine Steinklappe
        const p = new Path2D(); p.moveTo(gx - b, y - bogen); p.lineTo(gx - b * 0.45, y + bogen * 0.4); p.lineTo(gx + b * 0.45, y + bogen * 0.4); p.lineTo(gx + b, y - bogen);
        if (auf < 0.03) { kopfLinie(c, p, w * 1.25); if (!K.klein) kopfLinie(c, svgPfad("M-.06 .81 L.38 .81"), w * 0.7, shade(g, -0.3)); return; }
        p.lineTo(gx + b * 0.8, y - bogen + auf * 0.85); p.lineTo(gx + b * 0.4, y + bogen * 0.3 + auf); p.lineTo(gx - b * 0.4, y + bogen * 0.3 + auf); p.lineTo(gx - b * 0.8, y - bogen + auf * 0.85); p.closePath();
        flaeche(c, p, M.z > 0.5 ? "#dfe3d8" : "#2c2f36");
        drin(c, p, () => { const m = svgPfad(`M${gx - 0.12} .4 L${gx - 0.12} 1.1 M${gx + 0.12} .4 L${gx + 0.12} 1.1`); if (M.z > 0.5) kopfLinie(c, m, w * 0.5); else { flaeche(c, svgPfad(`M${gx - 0.15} .5 L${gx + 0.15} .5 L${gx + 0.13} ${(y + bogen * 0.4 + 0.1).toFixed(2)} L${gx - 0.13} ${(y + bogen * 0.4 + 0.1).toFixed(2)} Z`), "#dfe3d8"); } });
        kopfLinie(c, p, w * 0.95);
      },
      brauen(K) { // eine Platte, die in der Mitte bricht, sobald sie sich bewegt
        const { c, M, w, gx } = K, g = shade(K.C.skin, 0.1), p = svgPfad("M-.02 -.12 L.56 -.14 L.62 .02 L.54 .13 L-.02 .13 Z"), haelften = fn => { for (const s of [-1, 1]) { c.save(); c.translate(gx, -0.36 - M.bh * 0.13 + M.bt * 0.05 - (s > 0 ? M.ba * 0.12 : 0)); c.scale(s, 1); c.rotate(-M.bt * 0.3); fn(s); c.restore(); } };
        haelften(() => kopfLinie(c, p, w * 1.9));
        haelften(s => { flaeche(c, p, g); if (!K.klein) { flaeche(c, svgPfad("M-.02 -.12 L.56 -.14 L.6 -.05 L-.02 -.03 Z"), shade(K.C.skin, 0.38)); flaeche(c, svgPfad("M-.02 .07 L.58 .06 L.54 .13 L-.02 .13 Z"), shade(K.C.skin, s * K.li < 0 ? -0.28 : -0.16)); } });
        if (Math.abs(M.bt) + M.ba > 0.25) kopfLinie(c, svgPfad(`M${gx} ${-0.46 - M.bh * 0.13} L${gx + 0.03} ${-0.36 - M.bh * 0.13} L${gx - 0.02} ${-0.26 - M.bh * 0.13}`), w * 0.7);
      },
    },
    ueber(K) {
      const { c, M, w, gx } = K, n = svgPfad("M-.1 -.32 L.12 -.32 L.26 .37 L.2 .47 L-.18 .47 L-.24 .37 Z");
      c.save(); c.translate(gx + 0.02, -M.o * 0.04); teil(K, n, shade(K.C.skin, 0.12), 0.9, 0.09, 0.3);
      if (!K.klein) { flaeche(c, svgPfad("M-.03 -.24 L.05 -.24 L.09 .3 L-.05 .3 Z"), shade(K.C.skin, 0.38)); kopfLinie(c, svgPfad("M-.12 .39 L-.05 .39 M.08 .39 L.15 .39"), w * 0.7); }
      c.restore();
      // Stein bröselt, solange er sich verzieht
      if (!K.klein && M.o > 0.35 && !K.ruhig) for (let i = 0; i < 4; i++) { const f = (K.t * 1.3 + i * 0.29) % 1, s = i % 2 ? 1 : -1, p = oval(s * (0.9 + i * 0.04 + f * 0.14), -0.35 + i * 0.12 + f * f * 1.1, 0.055 - f * 0.02, 0.045 - f * 0.015); kopfLinie(c, p, w); flaeche(c, p, K.C.skin); }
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
