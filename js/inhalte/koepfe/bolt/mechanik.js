// Super Donnerblitz: im Zickzack aufs Tor
import { aim, ev } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y, 1050); },
    flug(st, b, dt, ziel) {
      const ph = Math.floor(b.fxT / 0.11);
      if (ph !== b.fxP) { b.fxP = ph; ev(st, { t: "zap", x: b.x, y: b.y }); }
      aim(b, ziel.x, ziel.y, 1050);
      const ax = b.vx / 1050, ay = b.vy / 1050, s = (ph % 2 ? 1 : -1) * (b.fxO ? -1 : 1) * 420;   // Zickzack für beide Seiten gespiegelt
      b.vx += -ay * s; b.vy += ax * s;
      return b.fxT > 1.8;
    },
  },
};
