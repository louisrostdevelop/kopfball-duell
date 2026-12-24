// Pass Premium: Flammen – drei Flammenschichten, Glutfunken steigen auf, Lava-Risse im Ring
import { circ, rahmenFlammen, rahmenLeuchten, rahmenMetallring, rahmenPfad, TAU } from "../../zeichnen.js";

const DUNKEL = ["#4b4f6b", "#232741", "#0b0e22"], FEUER = ["#ffe66b", "#ff8a1c", "#c2300c"];

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const w = r * 0.26;
  if (ebene === "back") {
    rahmenLeuchten(ctx, x, y, r, r * 2.1, "#ff7a1a", 0.6);
    rahmenFlammen(ctx, x, y, r + w * 0.85, r * 0.48, t, FEUER, lw);
    rahmenMetallring(ctx, x, y, r, r + w, DUNKEL, lw);
    ctx.save(); rahmenPfad(ctx, x, y, r, r + w); ctx.clip(); ctx.globalCompositeOperation = "lighter";
    const glow = t === undefined ? 0.8 : 0.6 + 0.4 * Math.sin(t * 4);
    ctx.strokeStyle = `rgba(255,140,30,${glow})`; ctx.lineWidth = lw * 0.9; ctx.shadowColor = "#ff7a1a"; ctx.shadowBlur = r * 0.2;
    for (let k = 0; k < 9; k++) { const a = k * TAU / 9; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a + 0.12) * (r + w * 0.5), y + Math.sin(a + 0.12) * (r + w * 0.5)); ctx.lineTo(x + Math.cos(a + 0.05) * (r + w), y + Math.sin(a + 0.05) * (r + w)); ctx.stroke(); }
    ctx.restore();
    return;
  }
  if (t !== undefined) { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 10; k++) { const ph = (t * 0.7 + k * 0.137) % 1, a = -Math.PI / 2 + (k - 4.5) * 0.28 + Math.sin(t + k) * 0.1, rr = r + w + ph * r * 1.1; ctx.globalAlpha = 1 - ph; circ(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * 0.05 * (1 - ph * 0.5)); ctx.fillStyle = "#ffd43b"; ctx.fill(); } ctx.restore(); }
};
