// Super Feuerball: geradeaus und schnell. Wer abwehrt, fliegt um. Auch das Power-up Feuerschuss zündet ihn
import { aim, ev } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y, 1900); },
    flug: (st, b) => b.fxT > 1.6,
    preis(st, p) { p.vx = -p.dir * 420; p.vy = Math.min(p.vy, -260); p.onG = false; p.stun = Math.max(p.stun, 0.3); ev(st, { t: "burn", i: p.i, x: p.x, y: p.y }); },
  },
};
