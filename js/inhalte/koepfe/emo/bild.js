// Emo: schwarzer Seitenpony über einem Auge, pinke Strähne, Kajal, Lippenpiercing
import { G, INK, TAU, shade, stroke, ell, shape, whiteOutside, mouthStd, zunge, stuecke, kern, regenwolke } from "../../zeichnen.js";

export default {
  kopf: {
    face: {
      eye: "std", eyeY: -0.02, liner: true, blush: false, mienen: { ruhe: { oben: 0.15 }, traurig: { traene: 0 } },
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        const mx = P.fx, my = y + r * 0.46, m = P.mood;
        if (m === "") { ctx.beginPath(); ctx.moveTo(mx - r * 0.15, my + r * 0.04); ctx.quadraticCurveTo(mx, my - r * 0.03, mx + r * 0.15, my + r * 0.04); stroke(ctx, lw); }
        else mouthStd(ctx, mx, my, r, dir, lw, P.M, 0.85);
        const wide = m === "angry" || m === "happy"; ctx.beginPath(); ctx.arc(mx + dir * r * (wide ? 0.3 : 0.2), my + r * (wide ? 0.12 : 0.09), r * 0.065, 0, TAU); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = "#cfd6e0"; ctx.stroke();
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      // Haarkappe + Pony, der das vordere Auge verdeckt
      const pony = () => {
        ctx.beginPath(); ctx.moveTo(x - dir * r * 0.97, y + r * 0.12);
        ctx.lineTo(x - dir * r * 1.18, y - r * 0.1); ctx.lineTo(x - dir * r * 0.99, y - r * 0.3);
        ctx.lineTo(x - dir * r * 1.24, y - r * 0.52); ctx.lineTo(x - dir * r * 0.93, y - r * 0.7);
        ctx.quadraticCurveTo(x - dir * r * 0.75, y - r * 1.12, x + dir * r * 0.15, y - r * 1.1);
        ctx.quadraticCurveTo(x + dir * r * 0.95, y - r * 1.0, x + dir * r * 0.98, y - r * 0.15);
        ctx.lineTo(x + dir * r * 0.86, y + r * 0.3); ctx.lineTo(x + dir * r * 0.72, y + r * 0.08);
        ctx.lineTo(x + dir * r * 0.58, y + r * 0.26); ctx.lineTo(x + dir * r * 0.44, y + r * 0.02);
        ctx.quadraticCurveTo(x + dir * r * 0.15, y - r * 0.32, x - dir * r * 0.3, y - r * 0.55);
        ctx.quadraticCurveTo(x - dir * r * 0.75, y - r * 0.45, x - dir * r * 0.97, y + r * 0.12);
      };
      whiteOutside(ctx, x, y, r, pony, lw);
      ctx.fillStyle = c.hair; ctx.fill(); stroke(ctx, lw);
      ctx.save(); pony(); ctx.clip();
      ctx.beginPath(); ctx.moveTo(x - dir * r * 0.05, y - r * 0.98); ctx.quadraticCurveTo(x + dir * r * 0.55, y - r * 0.72, x + dir * r * 0.66, y + r * 0.05);
      ctx.strokeStyle = c.acc; ctx.lineWidth = r * 0.11; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - dir * r * 0.45, y - r * 0.85); ctx.quadraticCurveTo(x + dir * r * 0.1, y - r * 0.8, x + dir * r * 0.3, y - r * 0.3);
      ctx.strokeStyle = shade(c.hair, 0.25); ctx.lineWidth = lw * 0.6; ctx.stroke();
      ctx.restore();
      pony(); stroke(ctx, lw);
    },
  },
  // Sad-Ball: Tränenspur, Tropfen fallen und platschen
  spur(c, o) {
    if (zunge(c, o.B, o.r * 1.35, 0.7, 0, 3, o.t)) { c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#5f7fe8"; c.fill(); } if (zunge(c, o.B, o.r, 0.5, 0, 2, o.t)) { c.fillStyle = "#a9c4ff"; c.fill(); }
    stuecke(c, o.B, 3, (p, k, z) => { const y = p.y + 20 + k * k * 260 + z * 20, x = p.x + (z - 0.5) * 34; if (y < G - 6) shape(c, q => { q.moveTo(x, y - 22); q.quadraticCurveTo(x + 18, y + 6, x, y + 10); q.quadraticCurveTo(x - 18, y + 6, x, y - 22); q.closePath(); }, "#7fd0ff", INK, 3.5); else shape(c, ell(x, G, 16, 4), "#7fd0ff", INK, 3); });
    kern(c, o, "#dbe6ff");
  },
  // Regenwolke zieht über dem Ball mit
  dazu(c, b, t) { regenwolke(c, b.x, b.y - b.r - 26, 20, t); },
};
