// K.O.: Boxhandschuh an einer Feder schießt aus dem Netz Richtung Gegner, Comic-Stern, Gegner sieht Sterne
import { back, bigText, clamp, COL, eo, G, INK, rand, schriftOrt, starPath, TAU } from "../../zeichnen.js";

function ext(t) {
  if (t < 0.18) return eo(t / 0.18);
  if (t < 1.15) return 1 + Math.sin((t - 0.18) * 25) * 0.05 * Math.exp(-(t - 0.18) * 4);
  return t < 1.5 ? 1 - eo((t - 1.15) / 0.35) : 0;
}

export default {
  dur: 2.6,
  react: { opp: "ko" },
  start(s, a) { a.shake(8); s.gy = G - 78; s.a = a; s.weit = clamp((s.ox - s.x) * s.dir - 92, 240, 1250); },   // bis kurz vor den Gegner
  back(ctx, s) {   // hinter den Spielern: trifft den Gegner, nicht den Schützen davor
    const e = ext(s.t); if (e <= 0.01) return;
    const L = s.weit, gx = s.x + s.dir * L * e, gy = s.gy, bx = gx - s.dir * 34;
    if (!s.hit && s.t >= 0.18) {
      s.hit = true; s.a.shake(22); s.a.flash("#fff", 0.3);
      for (let i = 0; i < s.a.n(14); i++) { const ang = rand(0, TAU), sp = rand(200, 600); s.a.P({ type: "star", x: gx + s.dir * 40, y: gy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 100, life: rand(0.5, 0.9), size: rand(7, 13), col: COL.gold, vr: rand(-8, 8), g: 600, drag: 2 }); }
    }
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    // Feder: Windungen als schräge Schleifen, Metall mit dunkler Kontur
    const n = Math.max(11, Math.round(s.weit / 40)), len = bx - s.x;
    for (const [w, c] of [[8, INK], [4, "#d7dce5"]]) {
      ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(s.x, gy);
      for (let k = 0; k < n; k++) { const x0 = s.x + len * k / n, x1 = s.x + len * (k + 1) / n; ctx.bezierCurveTo(x0 + (x1 - x0) * 0.1, gy - 20, x1 + (x1 - x0) * 0.4, gy - 20, x1 - (x1 - x0) * 0.1, gy + 18); }
      ctx.lineTo(bx, gy); ctx.stroke();
    }
    // Stulpe
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.rect(bx - (s.dir > 0 ? 24 : 0), gy - 30, 24, 60); ctx.fill(); ctx.stroke();
    // Handschuh: Körper, Daumen, Knöchel-Falte, Glanz
    ctx.fillStyle = "#e8302a";
    ctx.beginPath(); ctx.ellipse(gx, gy - 2, 52, 44, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(gx - s.dir * 10, gy + 30, 26, 16, s.dir * 0.35, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx - s.dir * 16, gy - 2, 30, s.dir > 0 ? -0.9 : Math.PI - 0.6, s.dir > 0 ? 0.6 : Math.PI + 0.9); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.ellipse(gx + s.dir * 12, gy - 24, 20, 9, -0.35 * s.dir, 0, TAU); ctx.fill();
    ctx.restore();
  },
  front(ctx, s) {
    // Comic-Stern "K.O." über dem Handschuh, nie im Band
    if (s.t >= 0.18 && s.t < 1.45) {
      const k = s.t - 0.18, a = schriftOrt(s), sc = back(k / 0.2), cx = s.x + s.dir * (s.weit + 130), cy = Math.max(s.gy - 170, a.y + 10 * a.k);
      ctx.save(); ctx.globalAlpha = clamp((1.45 - s.t) / 0.25, 0, 1) * s.deck; ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.rotate(-0.12 * s.dir);
      starPath(ctx, 0, 0, 78, 0, 12, 0.72); ctx.fillStyle = "#ffe14a"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = clamp((1.45 - s.t) / 0.25, 0, 1) * s.deck; bigText(ctx, "K.O.", cx, cy, 52, "#e8302a", -0.12 * s.dir, sc); ctx.globalAlpha = 1;
    }
  },
};
