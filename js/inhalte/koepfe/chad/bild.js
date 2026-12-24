// Chin Chad: V-Kiefer mit kantigem Kinn, kurzer Bart, Wangenknochen, hoch gegelte Haare, breites Zahngrinsen
import { INK, TAU, shade, stroke, shape, blobOut, jawBack, jawCover, flamme, stuecke, herz, kern, mouthStd } from "../../zeichnen.js";

// Außenkante des kantigen Kiefers
function chadJaw(ctx, x, y, r, dir) {
  const o = dir * r * 0.08;
  return () => { ctx.moveTo(x - r * 0.95, y + r * 0.22); ctx.lineTo(x - r * 0.86 + o, y + r * 0.66); ctx.lineTo(x - r * 0.34 + o, y + r * 1.03); ctx.lineTo(x + r * 0.34 + o, y + r * 1.03); ctx.lineTo(x + r * 0.86 + o, y + r * 0.66); ctx.lineTo(x + r * 0.95, y + r * 0.22); };
}

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw) { jawBack(ctx, chadJaw(ctx, x, y, r, dir), lw); },
    face: {
      eye: "std", eyeY: -0.1, eyeS: 0.92, brow: "heavy", blush: false,
      mienen: { ruhe: { oben: 0.15, s: 0.6, schief: 0.6 }, jubel: { z: 1, w: 1.6, o: 0.85, hoch: 0.3 }, kampf: { w: 1.6, o: 0.75, hoch: 0 }, traurig: { o: 0.34, traene: 0 }, pfosten: { hoch: 0.4 }, schreck: { hoch: 0.4 } },
      browCol: c => shade(c.hair, -0.2),
      under(ctx, c, x, y, r, dir, lw, o, P) {
        const jaw = chadJaw(ctx, x, y, r, dir);
        jawCover(ctx, c, x, y, r, jaw, lw);
        // Bart: dunkler Schatten im Kieferbereich, Mund und Wangen frei
        ctx.save(); ctx.beginPath(); jaw(); ctx.closePath(); ctx.clip();
        ctx.beginPath(); ctx.moveTo(x - r * 1.1, y + r * 0.18);
        ctx.quadraticCurveTo(x - r * 0.62, y + r * 0.62, P.fx - r * 0.3, y + r * 0.46);
        ctx.quadraticCurveTo(P.fx, y + r * 0.38, P.fx + r * 0.3, y + r * 0.46);
        ctx.quadraticCurveTo(x + r * 0.62, y + r * 0.62, x + r * 1.1, y + r * 0.18);
        ctx.lineTo(x + r * 1.1, y + r * 1.3); ctx.lineTo(x - r * 1.1, y + r * 1.3); ctx.closePath();
        ctx.fillStyle = shade(c.hair, 0.08); ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
        ctx.restore();
        ctx.beginPath(); jaw(); stroke(ctx, lw);
        // Wangenknochen + Nasenrücken
        ctx.strokeStyle = shade(c.skin, -0.25); ctx.lineWidth = lw * 0.65;
        [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(P.fx + s * r * 0.66, y + r * 0.12); ctx.quadraticCurveTo(P.fx + s * r * 0.58, y + r * 0.28, P.fx + s * r * 0.46, y + r * 0.32); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(P.fx + dir * r * 0.04, P.ey + r * 0.04); ctx.lineTo(P.fx + dir * r * 0.1, y + r * 0.26); ctx.lineTo(P.fx - dir * r * 0.02, y + r * 0.28); ctx.stroke();
      },
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        // Schnurrbart
        ctx.beginPath(); ctx.moveTo(P.fx - r * 0.3, y + r * 0.5); ctx.quadraticCurveTo(P.fx, y + r * 0.34, P.fx + r * 0.3, y + r * 0.47);
        ctx.quadraticCurveTo(P.fx, y + r * 0.44, P.fx - r * 0.3, y + r * 0.5); ctx.fillStyle = shade(c.hair, 0.08); ctx.fill();
        mouthStd(ctx, P.fx, y + r * 0.54, r, dir, lw, P.M, 1);
        ctx.beginPath(); ctx.moveTo(x + dir * r * 0.08, y + r * 1.02); ctx.lineTo(x + dir * r * 0.08, y + r * 0.91); stroke(ctx, lw * 0.6);
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      // hoch gegelt, Haaransatz mit Geheimratsecke, kurze Seiten
      blobOut(ctx, x, y, r, () => {
        ctx.beginPath(); ctx.moveTo(x - dir * r * 0.96, y - r * 0.12);
        ctx.quadraticCurveTo(x - dir * r * 1.1, y - r * 1.25, x + dir * r * 0.2, y - r * 1.32);
        ctx.quadraticCurveTo(x + dir * r * 1.0, y - r * 1.3, x + dir * r * 0.82, y - r * 0.68);
        ctx.quadraticCurveTo(x + dir * r * 0.62, y - r * 0.78, x + dir * r * 0.4, y - r * 0.68);
        ctx.quadraticCurveTo(x + dir * r * 0.1, y - r * 0.8, x - dir * r * 0.3, y - r * 0.64);
        ctx.quadraticCurveTo(x - dir * r * 0.62, y - r * 0.5, x - dir * r * 0.96, y - r * 0.12);
      }, c.hair, lw);
      ctx.strokeStyle = shade(c.hair, 0.4); ctx.lineWidth = lw * 0.7;
      ctx.beginPath(); ctx.moveTo(x + dir * r * 0.62, y - r * 0.82); ctx.quadraticCurveTo(x + dir * r * 0.1, y - r * 1.3, x - dir * r * 0.75, y - r * 0.7); ctx.stroke();
      ctx.lineWidth = lw * 0.5; ctx.strokeStyle = shade(c.hair, 0.25);
      ctx.beginPath(); ctx.moveTo(x + dir * r * 0.3, y - r * 0.76); ctx.quadraticCurveTo(x - dir * r * 0.2, y - r * 1.1, x - dir * r * 0.82, y - r * 0.42); ctx.stroke();
    },
  },
  // Rizz-Ball: Herzen in Schlangenlinie
  spur(c, o) {
    flamme(c, o.B, o.r, [["#ff4f9a", 1, 0.95], ["#ffd0e4", 0.4, 0.75]], o.t, 0, 0);
    stuecke(c, o.B, 4, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 60, y = p.y + p.ny * (z - 0.5) * 60 - k * 40, s = 16 + z * 8; shape(c, herz(x, y, s), p.id % 8 ? "#ff4f9a" : "#ffb3d2", INK, 4); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(x - s * 0.5, y - s * 0.4, s * 0.2, 0, TAU); c.fill(); });
    kern(c, o, "#ffe3ef");
  },
};
