// Crypto Bro: Föhnwelle, Sonnenbrille mit Laser-Augen beim Schuss, Goldkette mit Pfeil nach oben
import { INK, TAU, circ, shade, stroke, box, poly, shape, blob, chain, stuecke, kern, gedreht, ballScheibe, mouthStd } from "../../zeichnen.js";

export default {
  kopf: {
    face: {
      eye: "shades", eyeY: -0.04,
      mienen: { ruhe: { s: 0.5, schief: 0.7, w: 0.95 }, jubel: { z: 1, w: 1.6, o: 0.8, hoch: 0.4 }, kampf: { w: 1.55, o: 0.7, schief: 0.3 }, traurig: { traene: 0, w: 1.15 } },
      mouth(ctx, c, x, y, r, dir, lw, o, P) { mouthStd(ctx, P.fx, y + r * 0.42, r, dir, lw, P.M, 1); },
    },
    front(ctx, c, x, y, r, dir, lw, o) {
      ctx.beginPath(); ctx.moveTo(x - dir * r * 0.97, y - r * 0.15);
      ctx.quadraticCurveTo(x - dir * r * 1.0, y - r * 1.05, x - dir * r * 0.1, y - r * 1.12);
      ctx.quadraticCurveTo(x + dir * r * 0.75, y - r * 1.45, x + dir * r * 1.02, y - r * 0.82);
      ctx.quadraticCurveTo(x + dir * r * 0.5, y - r * 0.95, x + dir * r * 0.35, y - r * 0.62);
      ctx.quadraticCurveTo(x - dir * r * 0.1, y - r * 0.7, x - dir * r * 0.97, y - r * 0.15);
      ctx.fillStyle = c.hair; ctx.fill(); stroke(ctx, lw);
      ctx.beginPath(); ctx.moveTo(x - dir * r * 0.2, y - r * 1.0); ctx.quadraticCurveTo(x + dir * r * 0.4, y - r * 1.2, x + dir * r * 0.8, y - r * 0.92); ctx.strokeStyle = shade(c.hair, 0.4); ctx.lineWidth = lw * 0.8; ctx.stroke();
      const fx = x + dir * r * 0.14, ey = y - r * 0.06, gap = r * 0.27, mood = o.mood;
      ctx.beginPath(); ctx.moveTo(fx - gap - r * 0.32, ey - r * 0.12); ctx.lineTo(fx + gap + r * 0.32, ey - r * 0.12); stroke(ctx, lw * 1.2);
      [-1, 1].forEach(s => {
        const ex = fx + s * gap;
        ctx.beginPath(); ctx.moveTo(ex - r * 0.25, ey - r * 0.13); ctx.lineTo(ex + r * 0.25, ey - r * 0.13); ctx.quadraticCurveTo(ex + r * 0.24, ey + r * 0.2, ex, ey + r * 0.18); ctx.quadraticCurveTo(ex - r * 0.24, ey + r * 0.2, ex - r * 0.25, ey - r * 0.13);
        const g = ctx.createLinearGradient(0, ey - r * 0.13, 0, ey + r * 0.2); g.addColorStop(0, "#2a2350"); g.addColorStop(1, "#7b3fe4");
        ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw * 0.8);
        ctx.beginPath(); ctx.moveTo(ex - r * 0.14, ey - r * 0.05); ctx.lineTo(ex - r * 0.02, ey - r * 0.08); ctx.strokeStyle = c.acc; ctx.lineWidth = lw * 0.8; ctx.stroke();
        if (mood === "angry") { // Laser-Augen
          ctx.save(); ctx.globalCompositeOperation = "lighter";
          const gg = ctx.createRadialGradient(ex, ey + r * 0.03, 1, ex, ey + r * 0.03, r * 0.3); gg.addColorStop(0, "rgba(255,80,60,1)"); gg.addColorStop(1, "rgba(255,40,40,0)");
          ctx.fillStyle = gg; circ(ctx, ex, ey + r * 0.03, r * 0.3); ctx.fill();
          ctx.beginPath(); ctx.moveTo(ex, ey + r * 0.03); ctx.lineTo(ex + dir * r * 1.6, ey + r * 0.03 - r * 0.08); ctx.strokeStyle = "rgba(255,70,50,.85)"; ctx.lineWidth = r * 0.07; ctx.stroke();
          ctx.restore();
        }
      });
      const m = chain(ctx, x, y, r, dir, lw, r * 0.075, "#ffd43b", false);
      blob(ctx, () => circ(ctx, m.px, m.py, r * 0.11), "#ffd43b", lw * 0.6, true);
      ctx.beginPath(); ctx.moveTo(m.px, m.py + r * 0.05); ctx.lineTo(m.px, m.py - r * 0.055); ctx.moveTo(m.px - r * 0.04, m.py - r * 0.01); ctx.lineTo(m.px, m.py - r * 0.055); ctx.lineTo(m.px + r * 0.04, m.py - r * 0.01);
      stroke(ctx, lw * 0.55);
    },
  },
  // Kryptoball: Kerzen steigen grün, stürzen rot
  spur(c, o) {
    stuecke(c, o.B, 3, (p, k, z) => { const h = 16 + z * 20; c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(p.x, p.y - h - 11); c.lineTo(p.x, p.y + h + 11); c.stroke(); shape(c, box(p.x - 10, p.y - h, 20, h * 2, 3), p.auf ? "#2fd17c" : "#ff3d6e", INK, 4); });
    if (o.an) { const auf = o.b.fxP !== 1; gedreht(c, o.x + (auf ? 44 : -44) * o.dir, o.y + (auf ? -38 : -44), auf ? 0 : Math.PI, () => shape(c, poly([[0, -22], [19, 2], [8, 2], [8, 20], [-8, 20], [-8, 2], [-19, 2]]), auf ? "#2fd17c" : "#ff3d6e", INK, 5)); }
    kern(c, o, "#ffe3bd");
  },
  // Der Ball ist eine Münze mit Pfeil nach oben
  kleid(c, r, b) {
    c.rotate(b.a || 0); ballScheibe(c, r, "#fff3a0", "#f7931a");
    c.strokeStyle = "#a35a00"; c.beginPath(); c.arc(0, 0, r * 0.68, 0, TAU); c.moveTo(0, r * 0.4); c.lineTo(0, -r * 0.42); c.moveTo(-r * 0.25, -r * 0.12); c.lineTo(0, -r * 0.42); c.lineTo(r * 0.25, -r * 0.12); c.stroke();
  },
};
