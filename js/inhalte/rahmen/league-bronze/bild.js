// Liga: Wappen oben; je höher, desto mehr: Flügel ab Silber, Edelsteine ab Gold, Kristallspitzen ab Platin,
// kreisende Diamanten bei Diamant, Flammen-Aura und Krone bei Legende
import { INK, RAHMEN_METALL, rahmenEdelstein, rahmenFlammen, rahmenFluegel, rahmenFunkeln, rahmenGlanzlauf, rahmenLeuchten, rahmenMetallring, rahmenPfad, rahmenStern, rahmenStrahlen, stroke, TAU } from "../../zeichnen.js";

/** Wappenschild */
function shieldPath(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.moveTo(x - w, y - h * 0.5); ctx.quadraticCurveTo(x, y - h * 0.72, x + w, y - h * 0.5); ctx.lineTo(x + w, y + h * 0.05);
  ctx.quadraticCurveTo(x + w, y + h * 0.6, x, y + h * 0.85); ctx.quadraticCurveTo(x - w, y + h * 0.6, x - w, y + h * 0.05); ctx.closePath();
}

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const tier = ["bronze", "silver", "gold", "platinum", "diamond", "legend"].indexOf(f.league), M = RAHMEN_METALL[f.league], w = r * 0.3;
  if (ebene === "back") {
    if (tier === 5) rahmenFlammen(ctx, x, y, r + w * 0.9, r * 0.34, t, ["#ffe9ff", "#b98cff", "#5a2fc0"], lw);
    if (tier >= 3) { rahmenLeuchten(ctx, x, y, r, r * 2.1, M[1], 0.5); rahmenStrahlen(ctx, x, y, r, r * 2, 14, M[0], t, 0.3, 0.45); }
    if (tier >= 1) rahmenFluegel(ctx, x, y, r + w * 0.4, r * (0.34 + tier * 0.07), M, lw, Math.sin((t ?? 0) * 2.2) * 0.06);
    if (tier >= 3) for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + Math.PI / 8, b0 = r + w * 0.85, len = r * (k % 2 ? 0.14 : 0.22);
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.12) * b0, y + Math.sin(a - 0.12) * b0); ctx.lineTo(x + Math.cos(a) * (b0 + len), y + Math.sin(a) * (b0 + len)); ctx.lineTo(x + Math.cos(a + 0.12) * b0, y + Math.sin(a + 0.12) * b0); ctx.closePath();
      ctx.lineWidth = lw * 2.4; ctx.strokeStyle = "#fff"; ctx.stroke();
      const g = ctx.createLinearGradient(x, y, x + Math.cos(a) * (b0 + len), y + Math.sin(a) * (b0 + len)); g.addColorStop(0, M[2]); g.addColorStop(1, M[0]);
      ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw * 0.8);
    }
    rahmenMetallring(ctx, x, y, r, r + w, M, lw);
    if (tier === 4) { ctx.save(); rahmenPfad(ctx, x, y, r, r + w); ctx.clip(); ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = lw * 0.5; for (let k = 0; k < 18; k++) { const a = k * TAU / 18; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a + 0.18) * (r + w), y + Math.sin(a + 0.18) * (r + w)); ctx.stroke(); } ctx.restore(); }
    if (tier >= 2) rahmenGlanzlauf(ctx, x, y, r, r + w, t, 1, 0.6);
    if (tier >= 2) for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; rahmenEdelstein(ctx, x + Math.cos(a) * (r + w / 2), y + Math.sin(a) * (r + w / 2), w * 0.3, tier >= 4 ? "#8cc2ff" : "#ff3d6e", lw * 0.6); }
    return;
  }
  const sy = y - r - w * 0.75, sw = r * 0.4, sh = r * 0.56;
  shieldPath(ctx, x, sy, sw, sh); ctx.lineWidth = lw * 2.8; ctx.strokeStyle = "#fff"; ctx.stroke();
  const g = ctx.createLinearGradient(x - sw, sy - sh, x + sw, sy + sh); g.addColorStop(0, M[0]); g.addColorStop(0.5, M[1]); g.addColorStop(1, M[2]);
  ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw);
  shieldPath(ctx, x, sy, sw * 0.72, sh * 0.72); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.stroke();
  if (tier === 5) {
    const cy = sy - sh * 0.62, cw = sw * 0.9;
    ctx.beginPath(); ctx.moveTo(x - cw, cy + r * 0.12); ctx.lineTo(x - cw, cy - r * 0.16); ctx.lineTo(x - cw * 0.5, cy); ctx.lineTo(x, cy - r * 0.26); ctx.lineTo(x + cw * 0.5, cy); ctx.lineTo(x + cw, cy - r * 0.16); ctx.lineTo(x + cw, cy + r * 0.12); ctx.closePath();
    ctx.lineWidth = lw * 2.4; ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.fillStyle = "#ffd23f"; ctx.fill(); stroke(ctx, lw * 0.8);
    rahmenStern(ctx, x, sy + sh * 0.05, sw * 0.5, "#fff6b0", lw * 0.6);
  } else {
    ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK;
    for (let k = 0; k < Math.min(3, tier + 1); k++) { const yy = sy - sh * 0.22 + k * sh * 0.24; ctx.beginPath(); ctx.moveTo(x - sw * 0.5, yy); ctx.lineTo(x, yy + sh * 0.18); ctx.lineTo(x + sw * 0.5, yy); ctx.stroke(); }
    if (tier >= 3) rahmenEdelstein(ctx, x, sy + sh * 0.55, sw * 0.32, tier === 4 ? "#8cc2ff" : "#9ef0ea", lw * 0.6);
  }
  if (tier === 4 && t !== undefined) for (let k = 0; k < 3; k++) { const a = t * 0.9 + k * TAU / 3; rahmenEdelstein(ctx, x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75 * 0.85, r * 0.12, "#8cc2ff", lw * 0.6); }
  if (tier >= 3) rahmenFunkeln(ctx, x, y, r + w * 1.5, 7, t, "#ffffff", r * 0.16);
};
