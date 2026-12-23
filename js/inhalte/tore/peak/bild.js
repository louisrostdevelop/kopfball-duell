// Peak: ein Berg schießt aus dem Boden, Fahne in der Teamfarbe, Schnee staubt
import { back, bigText, COL, eo, fade, G, GOAL_W, INK, rand } from "../../zeichnen.js";

function berg(s) {
  const sink = eo((s.dur - s.t) / 0.4);
  return { mx: s.x + s.dir * (GOAL_W / 2 + 190), hw: 170, h: 215 * back(s.t / 0.4) * sink };
}

export default {
  dur: 3,
  start(s, a) {
    a.shake(16);
    s.ridge = Array.from({ length: 9 }, () => rand(-0.06, 0.06));
    const { mx, hw } = berg({ ...s, t: 1 });
    for (let i = 0; i < a.n(22); i++) a.P({ type: "smoke", x: mx + rand(-hw, hw), y: G - 6, vx: rand(-120, 120), vy: rand(-140, -30), life: rand(0.6, 1.1), size: rand(10, 18), col: "rgba(190,170,140,.65)", drag: 2 });
  },
  back(ctx, s, a) {
    const { mx, hw, h } = berg(s); if (h < 2) return;
    const top = G - h, L = [], R = [];
    for (let k = 0; k <= 8; k++) { const f = k / 8, j = s.ridge[k] * h; L.push([mx - hw + hw * f + j, G - h * f]); R.push([mx + hw - hw * f - j, G - h * f]); }
    ctx.save(); ctx.lineJoin = "round";
    const g = ctx.createLinearGradient(0, top, 0, G); g.addColorStop(0, "#9aa7c4"); g.addColorStop(1, "#4b5670");
    ctx.beginPath(); L.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); [...R].reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    // Schneekappe mit Zacken
    const cap = 0.32, cy = top + h * cap;
    ctx.beginPath(); ctx.moveTo(mx - hw * cap, cy);
    for (let k = 1; k <= 6; k++) ctx.lineTo(mx - hw * cap + hw * cap * 2 * k / 6, cy + (k % 2 ? 14 : -4));
    ctx.lineTo(mx, top); ctx.closePath(); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    // Fahne auf dem Gipfel
    const ph = 78 * eo((s.t - 0.35) / 0.25) * eo((s.dur - s.t) / 0.4);   // kurz genug, um unter dem Band zu bleiben
    if (ph > 1) {
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx, top); ctx.lineTo(mx, top - ph); ctx.stroke();
      const wv = Math.sin(s.t * 10) * 8, fx = mx - s.dir * 2, fy = top - ph, fh = 40 * Math.min(1, ph / 60);
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx - s.dir * 38, fy - 8 + wv, fx - s.dir * 76, fy + wv * 0.5);
      ctx.lineTo(fx - s.dir * 76, fy + fh + wv * 0.5); ctx.quadraticCurveTo(fx - s.dir * 38, fy + fh - 8 + wv, fx, fy + fh); ctx.closePath();
      ctx.fillStyle = s.col; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
    }
    ctx.restore();
    if (!s.snow && s.t > 0.45) { s.snow = true; for (let i = 0; i < a.n(30); i++) { const ang = rand(Math.PI * 1.05, Math.PI * 1.95); a.P({ type: "dot", x: mx, y: top, vx: Math.cos(ang) * rand(150, 500), vy: Math.sin(ang) * rand(150, 500), g: 500, life: rand(0.7, 1.3), size: rand(3, 6), col: "#fff", drag: 1.5 }); } }
  },
  front(ctx, s) {
    if (s.t < 0.5) return;
    const { mx } = berg(s);
    ctx.globalAlpha = fade(s); bigText(ctx, "PEAK", mx, G - 62, 84, COL.gold, -0.06 * s.dir, back((s.t - 0.5) / 0.25)); ctx.globalAlpha = 1;
  },
};
