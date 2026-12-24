// Yuki: Bob mit rundem Pony bis über die Brauen, Strähnen bis zum Kinn, Stern-Spange
import { INK, poly, shape, kopfStern, glint, lokal, hair, shine, zunge, stuecke, kern, gedreht } from "../../zeichnen.js";

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => hair(ctx, r, lw, [["M", -1.02, 0.52], ["Q", -1.2, -0.2, -1.0, -0.72], ["Q", -0.55, -1.25, 0.1, -1.17], ["Q", 0.85, -1.12, 1.06, -0.55],
        ["Q", 1.16, 0.0, 1.04, 0.5], ["Q", 0.98, 0.62, 0.86, 0.56], ["L", -0.86, 0.6], ["Q", -0.98, 0.64, -1.02, 0.52], ["Z"]], c.hair));
    },
    face: { brow: "none" },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        // Kappe mit gewelltem Pony (Unterkante über den Brauen)
        hair(ctx, r, lw, [["M", -0.99, 0.0], ["Q", -1.0, -1.08, 0.08, -1.08], ["Q", 1.0, -1.06, 0.99, -0.05], ["L", 0.9, 0.42], ["Q", 0.78, 0.5, 0.72, 0.38], ["L", 0.74, -0.42],
          ["Q", 0.6, -0.36, 0.46, -0.47], ["Q", 0.32, -0.36, 0.16, -0.47], ["Q", 0.0, -0.36, -0.16, -0.47], ["Q", -0.32, -0.38, -0.44, -0.46], ["Q", -0.62, -0.4, -0.7, -0.3],
          ["L", -0.72, 0.38], ["Q", -0.8, 0.5, -0.9, 0.42], ["Z"]], c.hair, { white: false });
        shine(ctx, r, lw, c.hair, [["M", -0.55, -0.82], ["Q", -0.2, -0.98, 0.18, -0.95]], 0.45);
        kopfStern(ctx, 0.58 * r, -0.66 * r, r * 0.2, c.acc, lw * 1.1);
        glint(ctx, 0.53 * r, -0.72 * r, r * 0.04);
      });
    },
  },
  // Eis: Bahn gefriert zu Kristallen
  spur(c, o) {
    if (zunge(c, o.B, o.r * 1.4, 0.75, 0.3, 0)) { c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#4fc3f0"; c.fill(); } if (zunge(c, o.B, o.r * 0.9, 0.6, 0.3, 0)) { c.fillStyle = "#e9fbff"; c.fill(); }
    stuecke(c, o.B, 3, (p, k, z) => gedreht(c, p.x, p.y, Math.atan2(p.ny, p.nx) + (p.id % 2 ? 0.55 : 2.6) * o.dir + (z - 0.5) * 0.5, () => { const L = (34 + z * 20) * Math.min(1, k * 6 + 0.3); shape(c, poly([[0, -L], [11, -L * 0.3], [8, L * 0.6], [-8, L * 0.6], [-11, -L * 0.3]]), "#7fe3ff", INK, 4); c.fillStyle = "#e9fbff"; c.beginPath(); poly([[0, -L * 0.8], [3, -L * 0.2], [1, L * 0.5], [-5, L * 0.4], [-5, -L * 0.25]])(c); c.fill(); }));
    kern(c, o, "#dff8ff", 1.3);
  },
};
