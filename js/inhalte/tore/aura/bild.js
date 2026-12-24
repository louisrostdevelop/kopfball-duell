// Aura +1000: goldene Lichtsäule, Zähler bis +1000 AURA, Sonnenbrillen schweben, Gegner wird grau
import { back, bigText, COL, eo, fade, G, rand, schriftOrt, TAU } from "../../zeichnen.js";

export default {
  dur: 3.4,
  react: { opp: "grey", me: "shades" },
  start(s, a) {
    a.shake(10); a.flash(COL.gold, 0.4);
    for (let i = 0; i < a.n(8); i++) a.P({ type: "emoji", text: "😎", x: s.x + s.dir * rand(0, 160), y: G - rand(40, 260), vx: rand(-40, 40), vy: rand(-120, -50), g: -20, life: 2.2, size: rand(26, 40), rot: rand(-0.4, 0.4), vr: rand(-1, 1), float: true });
    s.a = a;
  },
  back(ctx, s) {
    const f = fade(s), w = 150 * eo(s.t / 0.3) * f, x = s.x + s.dir * 50;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, "rgba(255,200,60,0)"); g.addColorStop(0.35, "rgba(255,200,60,.55)"); g.addColorStop(0.5, "rgba(255,250,220,.95)"); g.addColorStop(0.65, "rgba(255,200,60,.55)"); g.addColorStop(1, "rgba(255,200,60,0)");
    ctx.globalAlpha = 0.9 + 0.06 * Math.sin(s.t * 18); ctx.fillStyle = g; ctx.fillRect(x - w, -400, w * 2, G + 400);
    for (let k = 0; k < 3; k++) { const ph = (s.t * 0.9 + k / 3) % 1; ctx.globalAlpha = (1 - ph) * f; ctx.strokeStyle = COL.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, G - 2, 40 + ph * 260, (40 + ph * 260) * 0.16, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    if (s.t < s.dur - 0.6 && Math.random() < 0.7) s.a.P({ type: "dot", x: x + rand(-w * 0.8, w * 0.8), y: G - rand(0, 40), vx: rand(-20, 20), vy: rand(-520, -300), life: rand(0.6, 1), size: rand(2, 4), col: "#fff3c0", add: true });
  },
  front(ctx, s) {
    if (s.t < 0.2) return;
    const n = s.t >= 0.95 ? 1000 : Math.round(eo((Math.floor(s.t / 0.08) * 0.08 - 0.16) / 0.75) * 1000), bump = s.t > 0.95 && s.t < 1.2 ? 1 + 0.25 * Math.sin((s.t - 0.95) / 0.25 * Math.PI) : 1;
    const { x, y, k } = schriftOrt(s);
    ctx.globalAlpha = fade(s); bigText(ctx, `+${n} AURA`, x, y, 62 * k, COL.gold, -0.05 * s.dir, back((s.t - 0.2) / 0.25) * bump); ctx.globalAlpha = 1;
  },
};
