// Super Aimbot: fliegt über den Verteidiger, dann zieht die Zielhilfe ins Tor. Wer abwehrt, hat Lag
import { aim, clamp, ev, steer } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y - clamp((Math.abs(ziel.x - b.x) - 450) * 0.35, 0, 240), 1300); },   // aus der Ferne erst über den Verteidiger, dann zieht die Zielhilfe nach unten; nah am Tor flach (sonst an die Latte)
    flug(st, b, dt, ziel) { if (b.fxT > 0.22) steer(b, ziel.x, ziel.y, 12, 1700, dt); return b.fxT > 2.0; },
    preis(st, p) { p.stun = Math.max(p.stun, 0.5); ev(st, { t: "lag", i: p.i, x: p.x, y: p.y }); },
  },
};
