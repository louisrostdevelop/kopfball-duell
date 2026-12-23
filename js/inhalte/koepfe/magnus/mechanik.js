// Super Magnetball: das Tor zieht den Ball in einer Kurve an
import { dhypot, steer } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b) { b.vx = p.dir * 900; b.vy = -650; },
    flug(st, b, dt, ziel) { steer(b, ziel.x, ziel.y, 2.6 + 900 / Math.max(150, dhypot(ziel.x - b.x, ziel.y - b.y)), 1100, dt); return b.fxT > 2.4; },
  },
};
