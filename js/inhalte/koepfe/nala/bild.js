// Nala: zwei Afro-Puffs mit Struktur, runder Haaransatz, grünes Stirnband
import { INK, circ, shade, shape, blob, lokal, hair, headband, flamme, stuecke, kern, gedreht } from "../../zeichnen.js";

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => [-1, 1].forEach(s => {
        const px = s * 0.7 * r, py = -0.86 * r, pr = r * 0.48;
        const g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.35, pr * 0.1, px, py, pr); g.addColorStop(0, shade(c.hair, 0.3)); g.addColorStop(1, c.hair);
        blob(ctx, () => circ(ctx, px, py, pr), g, lw, true);
        ctx.strokeStyle = shade(c.hair, 0.35); ctx.lineWidth = lw * 0.45;
        [[-0.35, -0.3], [0.2, -0.45], [0.3, 0.1], [-0.25, 0.2]].forEach(([u, v]) => { ctx.beginPath(); ctx.arc(px + u * pr, py + v * pr, pr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
      }));
    },
    face: { brow: "std" },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        hair(ctx, r, lw, [["M", -0.98, -0.14], ["Q", -0.95, -1.02, 0.02, -1.0], ["Q", 0.95, -1.0, 0.97, -0.3], ["Q", 0.4, -0.66, -0.3, -0.58], ["Q", -0.8, -0.48, -0.98, -0.14], ["Z"]], c.hair, { white: false });
        headband(ctx, r, lw, c.acc, -0.8, 0.15);
      });
    },
  },
  // Bananenflanke: gelber Bogen, Bananen wirbeln heraus
  spur(c, o) {
    flamme(c, o.B, o.r, [["#ffc21f", 1.05, 0.95], ["#fff0a0", 0.5, 0.75]], o.t, 0, 0);
    stuecke(c, o.B, 6, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 60, p.y + p.ny * (z - 0.5) * 60 + k * 26, z * 6 + k * 5, () => { shape(c, q => { q.moveTo(-26, -10); q.quadraticCurveTo(0, 20, 26, -10); q.quadraticCurveTo(21, 30, 0, 30); q.quadraticCurveTo(-21, 30, -26, -10); q.closePath(); }, "#ffe14d", INK, 4); c.fillStyle = "#6a4a1c"; c.fillRect(-30, -15, 8, 8); }));
    kern(c, o, "#fff6c0");
  },
};
