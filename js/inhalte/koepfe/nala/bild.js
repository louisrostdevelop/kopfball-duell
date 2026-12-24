// Nala: selbstsichere Trickserin. Zwei Locken-Puffs, grünes Stirnband, goldene Creolen, kühler Blick mit einem Mundwinkel.
import { drin, flamme, gedreht, glanz, INK, kern, KOPFRUND, kopfLinie, oval, shape, stuecke, svgPfad, teil } from "../../zeichnen.js";

const HAAR = "#3d2622", LOCKE = "#80574a", GOLD = "#ffcb2e";
const puff = s => { const p = new Path2D(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, q = 0.44 + 0.055 * Math.abs(Math.sin(a * 4.5)); p.lineTo(s * 0.72 + Math.cos(a) * q, -0.86 + Math.sin(a) * q); } p.closePath(); return p; };
let PUFFS;
const puffs = () => (PUFFS ||= [puff(-1), puff(1)]);
const ring = (K, s) => { const a = K.ruhig ? 0 : Math.sin(K.t * 5 + s) * 0.05; return oval(s * 0.95 + a, 0.52, 0.17, 0.19); };

export default {
  kopf: {
    form: KOPFRUND,
    mienen: { ruhe: { oben: 0.12, s: 0.45, schief: 0.5, bh: 0.2, bt: 0.12, ba: 0.35, w: 0.75 }, jubel: { bh: 0.55 } },
    augen: { x: 0.3, y: 0.03, rx: 0.285, ry: 0.32 }, braue: { x: 0.33, y: -0.42, l: 0.26, h: 0.085, col: "#24120f", kante: "#c08a66" }, mund: { y: 0.58, b: 0.27, h: 0.42 },
    umriss: puffs,
    bewegt(K) {
      const { c, w } = K, ringe = [ring(K, -1), ring(K, 1)];
      return { rand: ringe.map(p => [p, 0.07]), malen() {
        for (const p of ringe) { kopfLinie(c, p, 0.07 + w); kopfLinie(c, p, 0.075, GOLD); }
        if (!K.klein) for (const s of [-1, 1]) glanz(c, s * 0.95 + K.li * 0.12, 0.4, 0.03, 0.03, 0, 0.95);
      } };
    },
    hinten(K) {
      puffs().forEach((p, n) => {
        const s = n ? 1 : -1;
        teil(K, p, HAAR, 1, 0.14, 0.36);
        if (!K.klein) for (const [u, v] of [[-0.17, -0.2], [0.13, -0.17], [-0.02, 0.03], [-0.26, 0.06], [0.24, 0.05]]) { const q = new Path2D(); q.arc(s * 0.72 + u, -0.86 + v, 0.08, Math.PI, Math.PI * 1.9); kopfLinie(K.c, q, 0.045, LOCKE); }
      });
    },
    vorn(K) {
      const { c } = K, B = svgPfad(K.klein ? "M-.95 -.34 Q0 -1.06 .95 -.34 L.88 -.76 Q0 -1.52 -.88 -.76 Z" : "M-.95 -.46 Q0 -1.2 .95 -.46 L.84 -.72 Q0 -1.44 -.84 -.72 Z");
      teil(K, svgPfad("M-.96 -.02 C-1 -.7 -.55 -.96 0 -.96 C.55 -.96 1 -.7 .96 -.06 Q.72 -.72 .08 -.74 Q-.66 -.74 -.96 -.02 Z"), HAAR, 1, 0.1, 0.34);
      teil(K, B, "#2fe27f", 1, 0.06);
      if (!K.klein) drin(c, B, () => kopfLinie(c, svgPfad("M-.66 -.88 Q-.3 -1.06 .12 -1.07"), 0.055, "#c5ffdc"));
    },
    nase({ c, w }) { kopfLinie(c, svgPfad("M.1 .35 Q.19 .43 .29 .35"), w * 0.8); },
    ueber(K) { // Wimpern am vorderen Auge
      const { c, M, w, gx } = K; if (K.klein || M.kneif > 0.5) return;
      c.save(); c.translate(gx - 0.18, (M.oben - 0.3) * 0.12); kopfLinie(c, svgPfad("M.74 -.14 L.9 -.25 M.79 -.02 L.94 -.09"), w * 0.85); c.restore();
    },
  },
  // Bananenflanke: gelber Bogen, Bananen wirbeln heraus
  spur(c, o) {
    flamme(c, o.B, o.r, [["#ffc21f", 1.05, 0.95], ["#fff0a0", 0.5, 0.75]], o.t, 0, 0);
    stuecke(c, o.B, 6, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 60, p.y + p.ny * (z - 0.5) * 60 + k * 26, z * 6 + k * 5, () => { shape(c, q => { q.moveTo(-26, -10); q.quadraticCurveTo(0, 20, 26, -10); q.quadraticCurveTo(21, 30, 0, 30); q.quadraticCurveTo(-21, 30, -26, -10); q.closePath(); }, "#ffe14d", INK, 4); c.fillStyle = "#6a4a1c"; c.fillRect(-30, -15, 8, 8); }));
    kern(c, o, "#fff6c0");
  },
};
