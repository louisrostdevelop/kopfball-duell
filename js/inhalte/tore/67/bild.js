// 6-7: riesige 6 und 7 wippen abwechselnd wie die Handbewegung, 6er und 7er regnen
import { back, bigText, COL, fade, rand, schriftOrt } from "../../zeichnen.js";

export default {
  dur: 2.6,
  start(s, a) {
    a.shake(12); a.flash("#fff", 0.3);
    for (let i = 0; i < a.n(22); i++) a.P({ type: "glyph", text: i % 2 ? "7" : "6", x: s.x + rand(-20, 20), y: s.y + rand(-20, 20), vx: s.dir * rand(200, 800), vy: rand(-1100, -450), g: 1500, life: rand(1.6, 2.4), size: rand(32, 50), col: i % 3 ? s.col : COL.gold, rot: rand(-0.5, 0.5), vr: rand(-5, 5), drag: 1.1 });
  },
  front(ctx, s) {
    const f = fade(s), pop = back(s.t / 0.35) * (0.85 + 0.15 * f), w = Math.sin(s.t * 8), { x: cx, y: by, k } = schriftOrt(s);
    ctx.globalAlpha = f;
    bigText(ctx, "6", cx - 68 * k, by + (52 + w * 26) * k, 160 * k, COL.gold, -0.1 + w * 0.08, pop);
    bigText(ctx, "7", cx + 68 * k, by + (52 - w * 26) * k, 160 * k, s.col, 0.1 - w * 0.08, pop);
    ctx.globalAlpha = 1;
  },
};
