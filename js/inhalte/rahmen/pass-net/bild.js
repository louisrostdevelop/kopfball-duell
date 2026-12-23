// Pass: Tornetz – Netz zwischen zwei Pfosten-Ringen, das bei jedem "Treffer" ausbeult, mit Wucht-Strichen
import { circ, INK, rahmenPfad } from "../../zeichnen.js";

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const w = r * 0.32, hit = t === undefined ? 0 : Math.max(0, 1 - ((t * 0.7) % 1) * 3), bulge = hit * r * 0.12;
  if (ebene === "back") {
    circ(ctx, x, y, r + w + bulge + lw * 1.7); ctx.fillStyle = "#fff"; ctx.fill();
    circ(ctx, x, y, r + w + bulge + lw * 0.5); ctx.fillStyle = INK; ctx.fill();
    rahmenPfad(ctx, x, y, r, r + w + bulge); ctx.fillStyle = "#1b2c63"; ctx.fill();
    ctx.save(); rahmenPfad(ctx, x, y, r, r + w + bulge); ctx.clip();
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = lw * 0.55;
    const step = r * 0.13;
    for (let d = -3 * r; d < 3 * r; d += step) { ctx.beginPath(); ctx.moveTo(x + d - r * 3, y - r * 3); ctx.lineTo(x + d + r * 3, y + r * 3); ctx.moveTo(x + d + r * 3, y - r * 3); ctx.lineTo(x + d - r * 3, y + r * 3); ctx.stroke(); }
    ctx.restore();
    circ(ctx, x, y, r + w * 0.14); ctx.lineWidth = w * 0.3; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = w * 0.2; ctx.strokeStyle = "#f7f5ef"; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r + w * 0.14, Math.PI * 1.1, Math.PI * 1.6); ctx.lineWidth = w * 0.06; ctx.strokeStyle = "#fff"; ctx.stroke();
    ctx.lineWidth = lw; ctx.strokeStyle = INK; circ(ctx, x, y, r); ctx.stroke();
    return;
  }
  if (hit > 0.05) { ctx.save(); ctx.globalAlpha = hit; ctx.strokeStyle = "#fff"; ctx.lineWidth = lw; for (let k = 0; k < 3; k++) { const a = -0.7 + k * 0.2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r + w * 1.3), y + Math.sin(a) * (r + w * 1.3)); ctx.lineTo(x + Math.cos(a) * (r + w * 1.9), y + Math.sin(a) * (r + w * 1.9)); ctx.stroke(); } ctx.restore(); }
};
