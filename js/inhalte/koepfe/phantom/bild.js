// Phantom: Kapuze mit Spitze, Gesichtsöffnung, Schatten unter den Augen
import { INK, TAU, shade, stroke, shape, lokal, pfad, hair, shine, zunge, stuecke, kern } from "../../zeichnen.js";

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => hair(ctx, r, lw, [["M", -1.12, 0.75], ["Q", -1.3, -0.6, -0.5, -1.15], ["Q", -0.25, -1.26, -0.4, -1.4], ["Q", 0.55, -1.3, 0.9, -0.9], ["Q", 1.3, -0.3, 1.12, 0.75], ["Q", 0, 1.05, -1.12, 0.75], ["Z"]], c.hair));
    },
    face: {
      mienen: { ruhe: { oben: 0.12 } }, blushCol: "#b9a7ff",
      under(ctx, c, x, y, r, dir, lw, o, P) {
        [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(P.fx + s * P.gap, P.ey + P.es * 0.2, P.es * 1.05, P.es * 1.2, 0, 0, TAU); ctx.fillStyle = "rgba(91,75,138,.18)"; ctx.fill(); });
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        pfad(ctx, r, [["M", -1.0, 0.7], ["Q", -1.12, -0.7, -0.2, -1.04], ["Q", 0.9, -1.06, 1.04, 0.0], ["Q", 1.06, 0.4, 0.96, 0.7], ["Q", 0.9, -0.62, 0.12, -0.7], ["Q", -0.72, -0.66, -0.78, 0.2], ["Q", -0.8, 0.5, -1.0, 0.7], ["Z"]]);
        const g = ctx.createLinearGradient(0, -r, 0, r * 0.7); g.addColorStop(0, shade(c.hair, 0.15)); g.addColorStop(1, shade(c.hair, -0.25));
        ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw);
        pfad(ctx, r, [["M", 0.92, 0.62], ["Q", 0.86, -0.56, 0.12, -0.64], ["Q", -0.66, -0.6, -0.72, 0.2]]); ctx.strokeStyle = "rgba(20,10,40,.35)"; ctx.lineWidth = lw * 1.4; ctx.stroke();
        shine(ctx, r, lw, c.hair, [["M", -0.7, -0.78], ["Q", -0.35, -1.0, 0.1, -0.98]], 0.4);
      });
    },
  },
  // Geisterball: Schleier, kleine Geister bleiben zurück; verschwindet mit dem Ball
  spur(c, o) {
    c.globalAlpha = o.a * 0.75; if (zunge(c, o.B, o.r * 1.5, 0.6, 0.2, 5, o.t)) { c.fillStyle = "#c8b6ff"; c.fill(); } c.globalAlpha = 1;
    stuecke(c, o.B, 7, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 50, y = p.y - k * 60, s = 20; shape(c, q => { q.arc(x, y, s, Math.PI, 0); q.lineTo(x + s, y + s * 1.3); for (let j = 3; j >= -3; j--) q.lineTo(x + j * s / 3, y + s * (j % 2 ? 0.95 : 1.4)); q.closePath(); }, "#efe9ff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x - 5, y, 2.6, 0, TAU); c.arc(x + 5, y, 2.6, 0, TAU); c.fill(); });
    kern(c, o, "#efe9ff", 1.35);
  },
};
