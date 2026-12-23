// Super Flex: fliegt flach heran, dann ein Hüpfer über den Verteidiger ins Tor. Wer abwehrt, ist kurz geblendet
import { G, GOAL_W, W, aim, ballG, ev } from "../../werkzeug.js";

export default {
  super: {
    phasen: false, schwerkraft: b => (b.fxP === 1 ? 2.2 : 0),
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y - 20, 1150); },
    flug(st, b, dt, ziel) {
      const side = b.fxO ? -1 : 1;
      const gl = side > 0 ? W - GOAL_W : GOAL_W;
      if (b.fxP === 0) {
        aim(b, ziel.x, ziel.y - 20, 1150);
        // Hüpfer so berechnet, dass der Ball an der Torlinie wieder unten ist (über den Verteidiger, unter die Latte)
        if (Math.abs(gl - b.x) < 600) {
          const T = Math.abs(gl - b.x) / 1000, g = ballG(st) * 2.2, yl = Math.min(G - b.r - 8, ziel.y + 10);
          b.fxP = 1; b.vy = -Math.max(0, (0.5 * g * T * T - (yl - b.y)) / Math.max(0.05, T)); ev(st, { t: "launch", x: b.x, y: b.y });
        }
      } else b.vx = side * 1000;
      return b.fxT > 2.2;
    },
    preis(st, p) { p.confT = Math.max(p.confT, 0.6); ev(st, { t: "blind", i: p.i, x: p.x, y: p.y }); },
  },
};
