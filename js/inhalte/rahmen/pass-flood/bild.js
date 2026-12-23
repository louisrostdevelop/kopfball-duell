// Pass: Flutlicht – Stahlring, vier Masten mit schwenkenden Lichtkegeln, Zuschauer-Lichter auf dem Ring
import { circ, rahmenMetallring, stroke, TAU } from "../../zeichnen.js";

const STAHL = ["#8a96c8", "#3a4470", "#121a3a"];

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const w = r * 0.28, A = [-2.36, -0.79, 0.79, 2.36];
  if (ebene === "back") {
    A.forEach((a, k) => {
      const sw = Math.sin((t ?? 0) * 1.3 + k) * 0.35, px = x + Math.cos(a) * (r + w * 1.6), py = y + Math.sin(a) * (r + w * 1.6);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5;
      const dirA = a + Math.PI + sw, g = ctx.createRadialGradient(px, py, 2, px, py, r * 2.2); g.addColorStop(0, "rgba(255,252,220,.9)"); g.addColorStop(1, "rgba(255,252,220,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, r * 2.2, dirA - 0.28, dirA + 0.28); ctx.closePath(); ctx.fill(); ctx.restore();
    });
    rahmenMetallring(ctx, x, y, r, r + w, STAHL, lw);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < 36; k++) { const a = k * TAU / 36, on = t === undefined ? 0.6 : (Math.sin(t * 6 + k * 1.9) + 1) / 2; ctx.globalAlpha = 0.25 + on * 0.75; circ(ctx, x + Math.cos(a) * (r + w * 0.5), y + Math.sin(a) * (r + w * 0.5), w * 0.07); ctx.fillStyle = ["#ff6b1a", "#22d3ee", "#fff"][k % 3]; ctx.fill(); }
    ctx.restore();
    return;
  }
  A.forEach(a => {
    const px = x + Math.cos(a) * (r + w * 1.6), py = y + Math.sin(a) * (r + w * 1.6);
    ctx.save(); ctx.translate(px, py); ctx.rotate(a + Math.PI / 2);
    ctx.beginPath(); ctx.roundRect(-r * 0.27, -r * 0.14, r * 0.54, r * 0.28, r * 0.07); ctx.lineWidth = lw * 2.4; ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.fillStyle = "#2b3352"; ctx.fill(); stroke(ctx, lw * 0.8);
    ctx.shadowColor = "#fffbe0"; ctx.shadowBlur = r * 0.3; ctx.fillStyle = "#fffbe0";
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { circ(ctx, (i - 1) * r * 0.16, (j - 0.5) * r * 0.12, r * 0.045); ctx.fill(); }
    ctx.restore();
  });
};
