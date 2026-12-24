// Brainrot-Regen: absurde Dinge fallen vom Himmel und hüpfen, ein wackelndes Gehirn steigt auf
import { emoji, eo, fade, rand, schriftOrt, TAU } from "../../zeichnen.js";

export default {
  dur: 3.2,
  start(s, a) {
    a.shake(10); a.flash("#fff", 0.25);
    const items = ["🦈", "👟", "☕", "🍌", "🥖", "🧠", "🗿", "🐸", "🍝", "🦆", "🥔", "🛞"];
    for (let i = 0; i < a.n(32); i++) a.P({ type: "emoji", text: items[i % items.length], x: s.x + s.dir * rand(-20, 560), y: rand(-420, 160), vx: rand(-70, 70), vy: rand(100, 320), g: 1300, life: 3.1, size: rand(34, 60), rot: rand(0, TAU), vr: rand(-4, 4) });
  },
  front(ctx, s) {
    const f = fade(s), k = eo(s.t / 0.5), wob = 1 + Math.sin(s.t * 12) * 0.08;
    const { x, y, k: m } = schriftOrt(s);
    ctx.globalAlpha = f; emoji(ctx, "🧠", x, y + (90 - 60 * k) * m, 130 * m * k * wob * (0.85 + 0.15 * f), Math.sin(s.t * 5) * 0.2); ctx.globalAlpha = 1;
  },
};
