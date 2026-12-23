// Tina: türkise Locken mit Glanz, Lockenpony
import { G, INK, circ, shade, stroke, lokal, hair, shine, spurBand, stuecke, kern } from "../../zeichnen.js";

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        const curls = []; for (let k = 0; k <= 9; k++) { const a = Math.PI * (0.92 + k * 0.128); curls.push([Math.cos(a) * 0.98, Math.sin(a) * 0.98 - 0.04, 0.3 + (k % 2) * 0.04]); }
        curls.forEach(([u, v, s]) => { circ(ctx, u * r, v * r, s * r + lw * 1.4); ctx.fillStyle = "#fff"; ctx.fill(); });
        curls.forEach(([u, v, s]) => {
          const g = ctx.createRadialGradient((u - s * 0.3) * r, (v - s * 0.35) * r, r * 0.02, u * r, v * r, s * r); g.addColorStop(0, shade(c.hair, 0.35)); g.addColorStop(1, c.hair);
          circ(ctx, u * r, v * r, s * r); ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw * 0.8);
          ctx.beginPath(); ctx.arc(u * r, v * r, s * r * 0.5, Math.PI * 0.9, Math.PI * 1.9); ctx.strokeStyle = shade(c.hair, -0.25); ctx.lineWidth = lw * 0.45; ctx.stroke();
        });
      });
    },
    face: { brow: "std" },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        // Lockenpony: Kappe mit runden Locken als Unterkante
        hair(ctx, r, lw, [["M", -0.98, -0.1], ["Q", -1.0, -1.02, 0.04, -1.02], ["Q", 0.96, -1.0, 0.98, -0.3],
          ["Q", 1.0, -0.42, 0.86, -0.4], ["Q", 0.86, -0.6, 0.66, -0.5], ["Q", 0.6, -0.68, 0.4, -0.56], ["Q", 0.3, -0.72, 0.12, -0.58], ["Q", 0.0, -0.74, -0.16, -0.58],
          ["Q", -0.3, -0.7, -0.44, -0.54], ["Q", -0.62, -0.62, -0.7, -0.4], ["Q", -0.94, -0.42, -0.98, -0.1], ["Z"]], c.hair, { white: false });
        shine(ctx, r, lw, c.hair, [["M", -0.45, -0.86], ["Q", -0.05, -0.98, 0.35, -0.9]], 0.45);
      });
    },
  },
  // Tornado: Windhose unter dem Ball, danach Ringe entlang der Bahn
  spur(c, o) {
    if (o.b.fxP === 0 && o.an) {
      const n = o.hi ? 9 : 6, H = Math.max(30, G - o.y - 6);
      for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1), y = o.y + 14 + H * k, x = o.x + Math.sin(o.t * 9 + k * 5) * 16 * k, rx = 58 - 40 * k, a = o.t * 14 + i; for (const [lw, col] of [[16, INK], [10, i % 2 ? "#5effc8" : "#d9fff1"]]) { c.lineWidth = lw; c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.ellipse(x, y, rx, rx * 0.26, 0, a, a + 4.6); c.stroke(); } }
    } else {
      spurBand(c, o.B, o.r * 1.5, "rgba(94,255,200,.4)", 0, 0.8);
      stuecke(c, o.B, 3, (p, k) => { const w = Math.atan2(p.ny, p.nx) - Math.PI / 2, a = o.t * 14 + p.id; for (const [lw, col] of [[15, INK], [9, p.id % 2 ? "#5effc8" : "#d9fff1"]]) { c.lineWidth = lw * (1 - k * 0.4); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.ellipse(p.x, p.y, 9 + k * 6, 30 + k * 16, w, a, a + 4.4); c.stroke(); } });
    }
    kern(c, o, "#d9fff1");
  },
};
