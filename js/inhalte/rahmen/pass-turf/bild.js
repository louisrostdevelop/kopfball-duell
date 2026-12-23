// Pass: Rasen – Ring mit Mähstreifen, Eckfahnen, Kreide und ein Ball, der unten hin und her rollt
import { circ, INK, stroke, TAU } from "../../zeichnen.js";

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const w = r * 0.3;
  if (ebene === "back") {
    circ(ctx, x, y, r + w + lw * 1.7); ctx.fillStyle = "#fff"; ctx.fill();
    circ(ctx, x, y, r + w + lw * 0.5); ctx.fillStyle = INK; ctx.fill();
    for (let k = 0; k < 16; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r + w, k * TAU / 16, (k + 1) * TAU / 16); ctx.closePath(); ctx.fillStyle = k % 2 ? "#2fc463" : "#1f9e4c"; ctx.fill(); }
    ctx.strokeStyle = "#f7f5ef"; ctx.lineWidth = lw * 0.9; circ(ctx, x, y, r + w * 0.55); ctx.stroke();
    // Grasbüschel: kurze, weiche Halme in drei Grüntönen auf dem Außenrand
    for (let k = 0; k < 64; k++) {
      const a = k * TAU / 64, sway = Math.sin((t ?? 0) * 2.5 + k * 0.7) * 0.06, h = r * (0.07 + (k % 3) * 0.025);
      const R0 = r + w - lw * 0.2, bx = x + Math.cos(a) * R0, by = y + Math.sin(a) * R0, tx = x + Math.cos(a + sway) * (R0 + h), ty = y + Math.sin(a + sway) * (R0 + h), nx = -Math.sin(a) * r * 0.028, ny = Math.cos(a) * r * 0.028;
      ctx.beginPath(); ctx.moveTo(bx - nx, by - ny); ctx.quadraticCurveTo(tx - nx * 0.3, ty - ny * 0.3, tx, ty); ctx.quadraticCurveTo(tx + nx * 0.3, ty + ny * 0.3, bx + nx, by + ny); ctx.closePath();
      ctx.fillStyle = ["#2fc463", "#4fdc7c", "#1f9e4c"][k % 3]; ctx.fill();
    }
    ctx.lineWidth = lw; ctx.strokeStyle = INK; circ(ctx, x, y, r); ctx.stroke();
    return;
  }
  [-2.2, -0.94].forEach((a, k) => {
    const px = x + Math.cos(a) * (r + w * 0.9), py = y + Math.sin(a) * (r + w * 0.9), wave = Math.sin((t ?? 0) * 5 + k) * r * 0.05;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - r * 0.7); ctx.lineWidth = lw * 2.6; ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px, py - r * 0.7); ctx.quadraticCurveTo(px + r * 0.2, py - r * 0.66 + wave, px + r * 0.36, py - r * 0.58 + wave); ctx.lineTo(px, py - r * 0.42); ctx.closePath();
    ctx.fillStyle = k ? "#22d3ee" : "#ff6b1a"; ctx.fill(); stroke(ctx, lw * 0.8);
  });
  const ba = Math.PI / 2 + Math.sin((t ?? 0) * 1.2) * 0.9, bx = x + Math.cos(ba) * (r + w * 0.55), by = y + Math.sin(ba) * (r + w * 0.55), br = w * 0.42;
  circ(ctx, bx, by, br + lw * 1.4); ctx.fillStyle = "#fff"; ctx.fill(); circ(ctx, bx, by, br); ctx.fillStyle = "#f7f5ef"; ctx.fill(); stroke(ctx, lw * 0.8);
  ctx.save(); ctx.translate(bx, by); ctx.rotate((t ?? 0) * 4); ctx.fillStyle = INK;
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circ(ctx, Math.cos(a) * br * 0.62, Math.sin(a) * br * 0.62, br * 0.18); ctx.fill(); }
  circ(ctx, 0, 0, br * 0.22); ctx.fill(); ctx.restore();
};
