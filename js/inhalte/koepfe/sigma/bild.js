// Sigma: nach hinten gegelt, schmale schwarze Brille, Grinsen nur auf einer Seite, lächelt nie richtig
import { INK, TAU, shade, stroke, shape, stuecke, kern, mouthStd } from "../../zeichnen.js";

export default {
  kopf: {
    face: {
      eye: "slim", brow: "heavy", blush: false,
      mienen: { ruhe: { s: 0.25, schief: 0.8, w: 0.9 }, jubel: { s: 0.55, schief: 0.9, o: 0.5, z: 1, w: 1.35, hoch: 0 }, kampf: { s: -0.25, w: 1.45, o: 0.6 }, traurig: { traene: 0, s: -0.7, schief: 0.5 } },
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        ctx.beginPath(); ctx.arc(x, y + r * 0.05, r * 0.78, Math.PI * 0.22, Math.PI * 0.78); ctx.strokeStyle = shade(c.skin, -0.18); ctx.lineWidth = lw * 0.7; ctx.stroke();
        mouthStd(ctx, P.fx, y + r * 0.42, r, dir, lw, P.M, 1);
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      ctx.beginPath(); ctx.moveTo(x - dir * r * 0.97, y - r * 0.05);
      ctx.quadraticCurveTo(x - dir * r * 1.05, y - r * 1.12, x + dir * r * 0.15, y - r * 1.12);
      ctx.quadraticCurveTo(x + dir * r * 0.85, y - r * 1.08, x + dir * r * 0.9, y - r * 0.5);
      ctx.quadraticCurveTo(x + dir * r * 0.3, y - r * 0.68, x - dir * r * 0.55, y - r * 0.45);
      ctx.quadraticCurveTo(x - dir * r * 0.8, y - r * 0.3, x - dir * r * 0.97, y - r * 0.05);
      ctx.fillStyle = c.hair; ctx.fill(); stroke(ctx, lw);
      ctx.strokeStyle = shade(c.hair, 0.3); ctx.lineWidth = lw * 0.5;
      [0, 0.16].forEach(k => { ctx.beginPath(); ctx.moveTo(x + dir * r * (0.55 - k), y - r * (0.72 - k * 0.15)); ctx.quadraticCurveTo(x - dir * r * (0.05 + k), y - r * (1.0 - k * 0.2), x - dir * r * (0.7 - k * 0.3), y - r * (0.45 - k * 0.6)); ctx.stroke(); });
      const fx = x + dir * r * 0.14, ey = y - r * 0.02, gap = r * 0.27;
      ctx.beginPath(); ctx.moveTo(fx - gap - r * 0.26, ey - r * 0.06); ctx.lineTo(fx + gap + r * 0.26, ey - r * 0.06); stroke(ctx, lw);
      [-1, 1].forEach(s => {
        const ex = fx + s * gap;
        ctx.beginPath(); ctx.roundRect(ex - r * 0.21, ey - r * 0.08, r * 0.42, r * 0.17, r * 0.05); ctx.fillStyle = "#101014"; ctx.fill(); stroke(ctx, lw * 0.7);
        ctx.beginPath(); ctx.moveTo(ex - r * 0.12, ey - r * 0.03); ctx.lineTo(ex - r * 0.04, ey - r * 0.03); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = lw * 0.6; ctx.stroke();
      });
      // Rollkragen: schmaler Strickbund auf dem weißen Rand unten am Kopf
      const cy = y + r * 0.06, cr = r * 1.04, w = r * 0.075;
      ctx.beginPath(); ctx.arc(x, cy, cr, Math.PI * 0.36, Math.PI * 0.64);
      ctx.lineWidth = w + lw * 1.4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.lineWidth = w; ctx.strokeStyle = c.acc; ctx.stroke();
      ctx.strokeStyle = shade(c.acc, 0.22); ctx.lineWidth = lw * 0.45;
      for (let k = 0; k <= 5; k++) {
        const a = Math.PI * (0.38 + 0.24 * k / 5), ca = Math.cos(a), sa = Math.sin(a);
        ctx.beginPath(); ctx.moveTo(x + ca * (cr - w * 0.32), cy + sa * (cr - w * 0.32)); ctx.lineTo(x + ca * (cr + w * 0.32), cy + sa * (cr + w * 0.32)); ctx.stroke();
      }
    },
  },
  // Ghosting: gelesen, aber keine Antwort: Sprechblasen verblassen
  spur(c, o) {
    stuecke(c, o.B, 8, (p, k) => { const x = p.x, y = p.y - 8 - k * 30; shape(c, q => { q.moveTo(x - 26, y - 15); q.lineTo(x + 26, y - 15); q.lineTo(x + 26, y + 13); q.lineTo(x - 8, y + 13); q.lineTo(x - 18, y + 25); q.lineTo(x - 18, y + 13); q.lineTo(x - 26, y + 13); q.closePath(); }, "#eef1fa", INK, 4); c.fillStyle = "#7f8bab"; c.beginPath(); for (const d of [-13, 0, 13]) { c.moveTo(x + d + 4, y); c.arc(x + d, y, 4, 0, TAU); } c.fill(); });
    kern(c, o, "#eef1fa", 1.3);
  },
};
