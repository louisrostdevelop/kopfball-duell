// Tank: Glatze mit Glanz, Schweißband, Vollbart mit Struktur und Schnurrbart
import { G, INK, TAU, shade, stroke, lokal, pfad, hair, headband, stuecke, wolke, kern } from "../../zeichnen.js";

export default {
  kopf: {
    face: {
      brow: "heavy", browCol: c => shade(c.hair, -0.25), blush: false,
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        const m = P.mood;
        lokal(ctx, x, y, dir, () => {
          hair(ctx, r, lw, [["M", -0.9, 0.12], ["Q", -0.86, 0.95, -0.2, 1.18], ["Q", 0.14, 1.32, 0.42, 1.14], ["Q", 0.96, 0.86, 0.94, 0.14],
            ["Q", 0.66, 0.34, 0.5, 0.26], ["Q", 0.14, 0.18, -0.2, 0.26], ["Q", -0.6, 0.36, -0.9, 0.12], ["Z"]], c.hair);
          ctx.strokeStyle = shade(c.hair, 0.3); ctx.lineWidth = lw * 0.45;
          [[-0.6, 0.5], [-0.3, 0.78], [0.05, 0.92], [0.42, 0.78], [0.68, 0.5], [-0.05, 0.6], [0.3, 0.52]].forEach(([u, v]) => { ctx.beginPath(); ctx.moveTo(u * r, v * r); ctx.quadraticCurveTo((u + 0.04) * r, (v + 0.1) * r, (u - 0.02) * r, (v + 0.17) * r); ctx.stroke(); });
          const mx = 0.14 * r, my = 0.54 * r;
          ctx.beginPath();
          if (m === "happy") { ctx.moveTo(mx - r * 0.24, my - r * 0.04); ctx.quadraticCurveTo(mx, my + r * 0.3, mx + r * 0.24, my - r * 0.04); ctx.closePath(); ctx.fillStyle = "#7a1f2b"; ctx.fill(); stroke(ctx, lw * 0.8); ctx.beginPath(); ctx.moveTo(mx - r * 0.17, my); ctx.lineTo(mx + r * 0.17, my); ctx.strokeStyle = "#fff"; ctx.lineWidth = lw * 0.8; ctx.stroke(); }
          else if (m === "sad") { ctx.arc(mx, my + r * 0.14, r * 0.14, Math.PI * 1.15, Math.PI * 1.85); stroke(ctx, lw * 0.9); }
          else if (m === "angry") { ctx.rect(mx - r * 0.16, my - r * 0.05, r * 0.32, r * 0.12); ctx.fillStyle = "#fff"; ctx.fill(); stroke(ctx, lw * 0.8); }
          else { ctx.ellipse(mx, my + r * 0.02, r * 0.12, r * 0.05, 0, 0, TAU); ctx.fillStyle = "#5a1a22"; ctx.fill(); stroke(ctx, lw * 0.6); }
          pfad(ctx, r, [["M", -0.22, 0.42], ["Q", 0.14, 0.24, 0.5, 0.42], ["Q", 0.38, 0.5, 0.14, 0.42], ["Q", -0.08, 0.5, -0.22, 0.42], ["Z"]]);
          ctx.fillStyle = shade(c.hair, -0.1); ctx.fill(); stroke(ctx, lw * 0.7);
        });
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        ctx.beginPath(); ctx.ellipse(-0.3 * r, -0.72 * r, r * 0.26, r * 0.12, -0.5, 0, TAU); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fill();
        headband(ctx, r, lw, c.acc, -0.56, 0.15);
      });
    },
  },
  // Riesenball: Druckwellen vor sich her, Staub am Boden
  spur(c, o) {
    const tief = G - o.y < o.r * 3;
    stuecke(c, o.B, 4, (p, k) => { const w = Math.atan2(p.ny, p.nx) - Math.PI / 2, r = o.r * (1.05 - k * 0.35); for (const [lw, col] of [[22, INK], [14, k < 0.4 ? "#ffd27a" : "#ff9f43"]]) { c.lineWidth = lw * (1 - k * 0.6); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.arc(p.x, p.y, r, w + Math.PI - 0.95, w + Math.PI + 0.95); c.stroke(); } });
    if (tief) stuecke(c, o.B, 5, (p, k, z) => wolke(c, p.x + (z - 0.5) * 50, G - 6 - k * 26, 10 + k * 14, "#e7d3b4"));
    kern(c, o, "#ffd9a0", 1.12);
  },
};
