// Raver: Space Buns in Neon, Leuchtband am Haaransatz, Glitzer
import { INK, TAU, circ, shade, stroke, box, shape, capPath, kopfStern, blob, headClip, spurBand, stuecke, kern } from "../../zeichnen.js";

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw) {
      [-1, 1].forEach(s => {
        const bx = x + s * r * 0.5, by = y - r * 1.1, br = r * 0.28;
        const g = ctx.createRadialGradient(bx - r * 0.08, by - r * 0.1, r * 0.03, bx, by, br * 1.1);
        g.addColorStop(0, shade(c.hair, 0.35)); g.addColorStop(1, c.hair);
        blob(ctx, () => circ(ctx, bx, by, br), g, lw, true);
        ctx.strokeStyle = shade(c.hair, -0.25); ctx.lineWidth = lw * 0.6;
        ctx.beginPath(); ctx.arc(bx, by + br * 0.35, br * 0.75, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
        ctx.beginPath(); ctx.arc(bx, by + br * 0.75, br * 0.85, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke();
      });
    },
    face: {
      eye: "std", eyeY: 0.04, blushCol: "#ff6fd1",
      under(ctx, c, x, y, r, dir, lw, o, P) {
        [-1, 1].forEach(s => kopfStern(ctx, P.fx + s * r * 0.52, y + r * 0.34, r * 0.075, "#fff", lw * 0.6));
      },
    },
    front(ctx, c, x, y, r, dir, lw, o) {
      capPath(ctx, x, y, r, Math.PI * 1.1, Math.PI * 1.9, lw * 0.5); ctx.fillStyle = c.hair; ctx.fill(); stroke(ctx, lw);
      ctx.beginPath(); ctx.arc(x, y, r * 0.78, Math.PI * 1.22, Math.PI * 1.42); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = lw * 1.1; ctx.stroke();
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(x + s * r * 0.45, y - r * 0.88, r * 0.15, r * 0.07, s * 0.45, 0, TAU); ctx.fillStyle = c.acc; ctx.fill(); stroke(ctx, lw * 0.6); });
      // Leuchtband am Haaransatz
      const top = y - r * 0.36, h = r * 0.11, pulse = 0.7 + 0.3 * Math.sin((o.t || 0) * 5);
      headClip(ctx, x, y, r, lw);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35 * pulse; ctx.fillStyle = c.acc; ctx.fillRect(x - r, top - h * 0.8, r * 2, h * 2.6); ctx.restore();
      ctx.fillStyle = c.acc; ctx.fillRect(x - r, top, r * 2, h);
      ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(x - r, top + h * 0.2, r * 2, h * 0.25);
      ctx.beginPath(); ctx.moveTo(x - r, top); ctx.lineTo(x + r, top); ctx.moveTo(x - r, top + h); ctx.lineTo(x + r, top + h); stroke(ctx, lw * 0.6);
      ctx.restore();
    },
  },
  // Bass-Drop: Pegelbalken schlagen entlang der Bahn aus
  spur(c, o) {
    spurBand(c, o.B, 6, "rgba(94,255,200,.6)", 0, 0.9);
    stuecke(c, o.B, 2, (p, k) => { const h = (16 + 30 * Math.abs(Math.sin(p.id * 1.7 + o.t * 9))) * (1 - k * 0.5); shape(c, box(p.x - 5, p.y - h, 10, h * 2, 4), p.id % 4 ? "#5effc8" : "#ff4fd8", INK, 4); });
    if (o.b.fxP === 1 && o.an) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 12 + 34 * Math.abs(Math.sin(o.t * 11 + i * 1.3)); shape(c, box(o.x + s * (o.r + 16 + i * 17) - 6, o.y - h, 12, h * 2, 4), i % 2 ? "#5effc8" : "#ff4fd8", INK, 4); }
    kern(c, o, "#e3fff5");
  },
  // Nach dem Drop laufen Schallringe vom Ball weg
  dazu(c, b, t) {
    if (b.fxP !== 1) return;
    c.strokeStyle = "#5effc8"; c.lineWidth = 3;
    for (let k = 0; k < 3; k++) { const ph = (t * 2.2 + k / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(b.x, b.y, b.r * (1.3 + ph * 2.6), 0, TAU); c.stroke(); }
  },
};
