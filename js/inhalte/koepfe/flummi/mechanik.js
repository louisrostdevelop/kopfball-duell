// Super Flummi: springt flach, hoch, flach … Richtung Tor (nicht über die Latte, nicht zurück ins eigene Tor). Vom ersten
// Blocker prallt er ab und springt weiter
import { G, ballG } from "../../werkzeug.js";

export default {
  super: {
    phasen: false, schwerkraft: 1, abprall: 1.06, haelt: ["wand", "latte", "hindernis"],
    start(st, p, b) { b.vx = (p.i ? -1 : 1) * 1450; b.vy = 500; },
    flug(st, b) {
      const side = b.fxO ? -1 : 1;
      if (b.y + b.r > G - 4 && b.vy < 0) { b.fxK = (b.fxK || 0) + 1; b.vy = -Math.sqrt(2 * ballG(st) * (b.fxK % 2 ? 60 : 165)); }   // flach, hoch, flach …: schwer zu timen
      b.vx = side * Math.max(1300, Math.abs(b.vx));
      return b.fxT > 3.2;
    },
    beruehrt(st, p, b) {
      if (!b.fxDY) { b.fxDY = 1; b.fxTY = b.fxT + 0.3; p.stun = Math.max(p.stun, 0.3); return true; }
      return b.fxT < b.fxTY;   // derselbe Zusammenstoß
    },
    boden: () => true,
  },
};
