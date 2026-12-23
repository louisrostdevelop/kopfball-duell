// Super Banane: hoher Bogen, der sich zum Tor hin eindreht
import { dhypot, steer } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b) { b.vx = p.dir * 700; b.vy = -900; },
    flug(st, b, dt, ziel) {
      // aus der Nähe enger einlenken, sonst fliegt die Kurve übers Tor
      steer(b, ziel.x, ziel.y + 20, 2.6 + b.fxT * 2 + 900 / Math.max(150, dhypot(ziel.x - b.x, ziel.y - b.y)), 900, dt);
      return b.fxT > 2.2;
    },
  },
};
