// Pass: Neon – zwei Röhren mit Lauflichtern, Zickzack-Blitze und Farbwechsel
import { circ, INK, rahmenLeuchten, rahmenPfad, TAU } from "../../zeichnen.js";

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const w = r * 0.3, hue = (t ?? 0) * 40;
  if (ebene === "back") {
    circ(ctx, x, y, r + w + lw * 1.7); ctx.fillStyle = "#fff"; ctx.fill();
    circ(ctx, x, y, r + w + lw * 0.5); ctx.fillStyle = INK; ctx.fill();
    rahmenPfad(ctx, x, y, r, r + w); ctx.fillStyle = "#11142e"; ctx.fill();
    rahmenLeuchten(ctx, x, y, r, r * 2, `hsl(${(hue + 300) % 360},100%,60%)`, 0.5);
    [[r + w * 0.3, 300], [r + w * 0.72, 190]].forEach(([rr, h0], i) => {
      const col = `hsl(${(h0 + hue) % 360},100%,62%)`;
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.shadowColor = col; ctx.shadowBlur = r * 0.35;
      circ(ctx, x, y, rr); ctx.lineWidth = w * 0.17; ctx.strokeStyle = col; ctx.stroke();
      for (let k = 0; k < 10; k++) { const a = (i ? -1 : 1) * (t ?? 0) * 1.6 + k * TAU / 10; circ(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr, w * 0.1); ctx.fillStyle = "#fff"; ctx.fill(); }
      ctx.restore();
    });
    ctx.lineWidth = lw; ctx.strokeStyle = INK; circ(ctx, x, y, r); ctx.stroke();
    return;
  }
  if (t !== undefined) for (let k = 0; k < 4; k++) {
    if (Math.sin(t * 5 + k * 2.4) < 0.75) continue;
    const a = k * TAU / 4 + 0.6 + Math.sin(t) * 0.2, col = `hsl(${(hue + k * 70) % 360},100%,70%)`;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.shadowColor = col; ctx.shadowBlur = r * 0.3; ctx.strokeStyle = col; ctx.lineWidth = lw * 1.2;
    ctx.beginPath(); for (let j = 0; j <= 3; j++) { const rr = r + w * 0.85 + j * r * 0.08, aa = a + (j % 2 ? 0.06 : -0.06); ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } ctx.stroke(); ctx.restore();
  }
};
