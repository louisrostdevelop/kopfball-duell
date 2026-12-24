// Kalle: wilde Stachelfrisur nach hinten, rotes Stirnband mit wehenden Enden, Ponyspitzen unter dem Band
import { G, INK, TAU, circ, shade, stroke, shape, star, blob, lokal, pfad, hair, shine, headband, flamme, stuecke, kern } from "../../zeichnen.js";

// Band-Enden hinten am Kopf, wehen leicht
function ribbonTails(ctx, r, lw, col, y0, t) {
  const w = Math.sin((t || 0) * 7) * 0.06;
  [[0, 0], [0.16, 0.14]].forEach(([dy, dl]) => {
    const tail = () => pfad(ctx, r, [["M", -0.92, y0 + dy], ["Q", -1.18, y0 - 0.1 + dy + w, -1.42 - dl, y0 + 0.02 + dy - w], ["L", -1.36 - dl, y0 + 0.16 + dy - w], ["Q", -1.16, y0 + 0.1 + dy + w, -0.92, y0 + 0.14 + dy], ["Z"]]);
    blob(ctx, tail, shade(col, dy ? -0.12 : 0), lw * 0.75, true);
  });
  circ(ctx, -0.93 * r, (y0 + 0.08) * r, r * 0.09); ctx.fillStyle = shade(col, -0.05); ctx.fill(); stroke(ctx, lw * 0.6);
}

const FEUER = [["#ff4a1c", 2, 0.62], ["#ff9a26", 1.6, 0.5], ["#ffe14d", 1.22, 0.36]];
const funken = (c, B, cols, m = 4) => stuecke(c, B, m, (p, k, z) => shape(c, star(p.x + p.nx * (z - 0.5) * 70, p.y + p.ny * (z - 0.5) * 70 - k * 46, 8, 17 + z * 7, 4, z * 3), cols[(p.id / m) % cols.length | 0], INK, 3));
const boden = (c, x, col, w = 170) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, G + 2, w, 13, 0, 0, TAU); c.fill(); };

export default {
  kopf: {
    face: { brow: "heavy", browW: 0.9 },
    front(ctx, c, x, y, r, dir, lw, o) {
      lokal(ctx, x, y, dir, () => {
        hair(ctx, r, lw, [["M", -0.97, 0.08], ["L", -1.32, -0.2], ["L", -0.99, -0.4], ["L", -1.42, -0.72], ["L", -0.82, -0.78], ["L", -1.12, -1.22],
          ["L", -0.42, -0.98], ["L", -0.5, -1.46], ["L", -0.02, -1.02], ["L", 0.18, -1.44], ["L", 0.38, -0.97], ["L", 0.82, -1.2], ["L", 0.74, -0.76],
          ["L", 1.1, -0.74], ["L", 0.9, -0.5], ["Q", 0.2, -0.72, -0.62, -0.5], ["Q", -0.86, -0.3, -0.97, 0.08], ["Z"]], c.hair);
        shine(ctx, r, lw, c.hair, [["M", -0.62, -0.92], ["L", -0.86, -1.08]]);
        shine(ctx, r, lw, c.hair, [["M", -0.08, -0.94], ["L", -0.22, -1.2]]);
        headband(ctx, r, lw, c.acc, -0.74, 0.17);
        // Ponyspitzen unter dem Band
        hair(ctx, r, lw * 0.85, [["M", -0.3, -0.6], ["L", -0.1, -0.44], ["L", 0.06, -0.62], ["L", 0.3, -0.46], ["L", 0.42, -0.64], ["L", 0.7, -0.5], ["L", 0.74, -0.6], ["Q", 0.2, -0.72, -0.3, -0.6], ["Z"]], c.hair, { white: false, grad: false });
        ribbonTails(ctx, r, lw, c.acc, -0.7, o.t);
      });
    },
  },
  // Feuerball: Flammen, Glut am Boden und Funken
  spur(c, o) { boden(c, o.x - o.dir * 80, "rgba(255,170,60,.32)", 210); flamme(c, o.B, o.r, FEUER, o.t); kern(c, o); funken(c, o.B, ["#ff9a26", "#ffe14d"]); },
};
