// Super Tornado: schraubt sich hoch, dann saust der Ball aufs Tor
import { aim, dcos, ev, steer } from "../../werkzeug.js";

export default {
  super: {
    start(st, p, b) { b.fxBX = b.x; b.vx = 0; b.vy = -650; },
    flug(st, b, dt, ziel) {
      if (b.fxP === 0) {
        b.vx = (b.fxO ? -1 : 1) * dcos(b.fxT * 16) * 520 + (b.fxBX - b.x) * 3; b.vy = -620;
        if (b.fxT > 0.55 || b.y < 120) { b.fxP = 1; aim(b, ziel.x, ziel.y, 1300); ev(st, { t: "launch", x: b.x, y: b.y }); }
      } else steer(b, ziel.x, ziel.y, 4, 1250, dt);
      return b.fxT > 2.4;
    },
  },
};
