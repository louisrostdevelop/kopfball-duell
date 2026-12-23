// Gamer: Headset mit RGB-Ring und Mikro, Augenringe, wild beim Schuss
import { INK, TAU, stroke, blob, blobOut, mouthStd, spurBand, stuecke, kern } from "../../zeichnen.js";

export default {
  kopf: {
    face: {
      eye: "std", lid: 0.18, eyeY: 0.0, blush: false,
      under(ctx, c, x, y, r, dir, lw, o, P) {
        [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(P.fx + s * P.gap, P.ey + P.es * 0.55, P.es * 0.75, Math.PI * 0.2, Math.PI * 0.8); ctx.strokeStyle = "rgba(122,80,170,.55)"; ctx.lineWidth = lw * 1.2; ctx.stroke(); });
      },
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        const mx = P.fx, my = y + r * 0.46;
        if (P.mood === "angry") { // Rage
          ctx.beginPath(); ctx.ellipse(mx, my + r * 0.04, r * 0.17, r * 0.13, 0, 0, TAU); ctx.fillStyle = "#7a1f2b"; ctx.fill(); stroke(ctx, lw * 0.8);
          ctx.beginPath(); ctx.ellipse(mx, my - r * 0.05, r * 0.11, r * 0.035, 0, 0, TAU); ctx.fillStyle = "#fff"; ctx.fill();
        } else mouthStd(ctx, mx, my, r, dir, lw, P.mood, 0.85);
      },
    },
    front(ctx, c, x, y, r, dir, lw, o) {
      // Haarbüschel
      blob(ctx, () => { ctx.beginPath(); ctx.moveTo(x - r * 0.95, y - r * 0.25); ctx.quadraticCurveTo(x - r * 0.95, y - r * 1.0, x - r * 0.3, y - r * 1.02);
        ctx.quadraticCurveTo(x, y - r * 1.06, x + r * 0.42, y - r * 0.92);
        ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.85, x + r * 0.95, y - r * 0.25); ctx.quadraticCurveTo(x + dir * r * 0.5, y - r * 0.62, x + dir * r * 0.05, y - r * 0.5);
        ctx.quadraticCurveTo(x - dir * r * 0.5, y - r * 0.6, x - r * 0.95, y - r * 0.25); }, c.hair, lw, false);
      // Bügel
      ctx.beginPath(); ctx.arc(x, y + r * 0.02, r * 1.08, Math.PI * 1.08, Math.PI * 1.92);
      ctx.lineWidth = r * 0.16 + lw * 2.8; ctx.strokeStyle = "#fff"; ctx.stroke();
      ctx.lineWidth = r * 0.16 + lw * 1.6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.lineWidth = r * 0.16; ctx.strokeStyle = "#2a2e45"; ctx.stroke();
      // Mikro vom vorderen Ohr zum Mund
      ctx.beginPath(); ctx.moveTo(x + dir * r * 0.98, y + r * 0.2); ctx.quadraticCurveTo(x + dir * r * 0.95, y + r * 0.62, x + dir * r * 0.55, y + r * 0.6);
      ctx.lineWidth = lw * 2.4; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = "#2a2e45"; ctx.stroke();
      blob(ctx, () => { ctx.beginPath(); ctx.ellipse(x + dir * r * 0.5, y + r * 0.6, r * 0.1, r * 0.08, 0, 0, TAU); }, "#2a2e45", lw * 0.8, false);
      // Ohrmuscheln mit RGB-Ring
      const t = o.t || 0;
      [-1, 1].forEach(s => {
        const cx = x + s * r * 1.0, cy = y + r * 0.02;
        blobOut(ctx, x, y, r, () => { ctx.beginPath(); ctx.roundRect(cx - r * 0.2, cy - r * 0.34, r * 0.4, r * 0.66, r * 0.18); }, "#2a2e45", lw);
        ctx.beginPath(); ctx.roundRect(cx - r * 0.11, cy - r * 0.24, r * 0.22, r * 0.46, r * 0.1);
        ctx.strokeStyle = o.t === undefined ? c.acc : `hsl(${(t * 140 + s * 90) % 360},95%,62%)`; ctx.lineWidth = lw * 1.1; ctx.stroke();
      });
    },
  },
  // Aimbot: Zielrahmen am Ball, Messpunkte mit Kästchen auf der Bahn
  spur(c, o) {
    spurBand(c, o.B, 13, INK, 0, 0.9); spurBand(c, o.B, 7, "#ff3d6e", 0, 0.9);
    stuecke(c, o.B, 5, (p, k) => { const s = 16 + k * 8; for (const [lw, col] of [[11, INK], [6, "#ff3d6e"]]) { c.lineWidth = lw; c.strokeStyle = col; c.strokeRect(p.x - s, p.y - s, s * 2, s * 2); } });
    if (o.an) { const s = o.r * (1.65 + 0.12 * Math.sin(o.t * 16)); c.lineCap = "square"; c.lineJoin = "miter"; for (const [lw, col] of [[14, INK], [7.5, "#ff3d6e"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(o.x + u * s, o.y + v * s * 0.45); c.lineTo(o.x + u * s, o.y + v * s); c.lineTo(o.x + u * s * 0.45, o.y + v * s); } c.stroke(); } }
    kern(c, o, "#ffd9e3");
  },
  // Fadenkreuz im Tor, gestrichelte Linie vom Ball dorthin
  dazu(c, b, t, { ziel }) {
    const s = 30 - Math.min(1, b.fxT / 0.3) * 12;
    c.strokeStyle = "rgba(255,61,110,.9)"; c.lineWidth = 3;
    c.beginPath(); c.arc(ziel.x, ziel.y, s, 0, TAU); c.stroke();
    c.beginPath(); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([u, v]) => { c.moveTo(ziel.x + u * (s - 8), ziel.y + v * (s - 8)); c.lineTo(ziel.x + u * (s + 8), ziel.y + v * (s + 8)); }); c.stroke();
    c.setLineDash([6, 6]); c.globalAlpha = 0.6; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(ziel.x, ziel.y); c.stroke();
  },
};
