// Bouncy: pinke Haare mit seitlichem Pony (Augen frei), hoher Pferdeschwanz mit Haargummi, Kaugummiblase
import { G, INK, TAU, circ, stroke, ell, shape, blob, mouthStd, glint, lokal, hair, shine, stuecke, kern } from "../../zeichnen.js";

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw, o) {
      const sw = Math.sin((o.t || 0) * 6) * 0.08;
      lokal(ctx, x, y, dir, () => {
        hair(ctx, r, lw, [["M", -0.5, -0.92], ["Q", -1.15, -1.25 + sw, -1.42, -0.62 + sw], ["Q", -1.55, -0.1 + sw, -1.25, 0.25 + sw], ["Q", -1.3, -0.2 + sw, -1.05, -0.5], ["Q", -0.9, -0.7, -0.62, -0.62], ["Z"]], c.hair);
        shine(ctx, r, lw, c.hair, [["M", -0.85, -1.0 + sw], ["Q", -1.25, -0.85 + sw, -1.32, -0.45 + sw]], 0.45);
      });
    },
    face: {
      brow: "std",
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        const mx = P.fx, my = y + r * 0.42;
        mouthStd(ctx, mx, my, r, dir, lw, P.mood, 1);
        if (!P.mood && o.t !== undefined && Math.sin(o.t * 0.9) > 0.6) {
          const s = (Math.sin(o.t * 0.9) - 0.6) / 0.4;
          circ(ctx, mx + dir * r * 0.12, my + r * 0.05, r * 0.25 * s); ctx.fillStyle = "rgba(255,139,209,.88)"; ctx.fill(); stroke(ctx, lw * 0.5);
          glint(ctx, mx + dir * r * 0.05, my - r * 0.04, r * 0.06 * s);
        }
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        hair(ctx, r, lw, [["M", -0.98, 0.0], ["Q", -1.0, -1.04, 0.05, -1.06], ["Q", 0.9, -1.02, 0.98, -0.3], ["Q", 0.86, -0.42, 0.74, -0.36], ["Q", 0.5, -0.62, 0.1, -0.56],
          ["Q", -0.35, -0.5, -0.62, -0.36], ["Q", -0.86, -0.24, -0.98, 0.0], ["Z"]], c.hair, { white: false });
        shine(ctx, r, lw, c.hair, [["M", -0.5, -0.86], ["Q", -0.05, -1.0, 0.35, -0.9]], 0.45);
        blob(ctx, () => { ctx.beginPath(); ctx.ellipse(-0.62 * r, -0.86 * r, r * 0.15, r * 0.11, -0.7, 0, TAU); }, c.acc, lw * 0.8, true);
        glint(ctx, -0.66 * r, -0.92 * r, r * 0.035);
      });
    },
  },
  // Flummi: Nachbilder in Bonbonfarben und Aufprallringe am Boden
  spur(c, o) {
    stuecke(c, o.B, 4, (p, k) => { shape(c, ell(p.x, p.y, o.r * (1.05 - k * 0.5)), ["#ff8bd1", "#8be8ff", "#ffe14d"][Math.floor(p.id / 4) % 3], INK, 4); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(p.x - 6, p.y - 7, o.r * 0.22, 0, TAU); c.fill(); });
    o.B.forEach((p, i) => { const v = o.B[i - 1], n = o.B[i + 1]; if (!v || !n || p.y < G - o.r * 2.2 || p.y < v.y || p.y < n.y) return; c.globalAlpha = 1 - p.u; for (const [lw, col] of [[11, INK], [6, "#ff8bd1"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.ellipse(p.x, G - 2, 24 + p.u * 90, 6 + p.u * 14, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; });
    kern(c, o, "#ffe3f4");
  },
};
