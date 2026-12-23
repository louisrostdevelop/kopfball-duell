// Super Feuerbrezel: fliegt einen Looping über den Kopf, dann brennend aufs Tor. Wer abwehrt, fliegt um
import { aim, dcos, dsin, ev } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b) { b.vx = p.dir * 900; b.vy = -220; b.fxDX = p.dir; },
    flug(st, b, dt, ziel) {
      if (b.fxP === 0 && b.fxT > 0.22) { b.fxP = 1; b.fxBX = 0; }
      if (b.fxP === 1) {
        // Looping: Geschwindigkeit dreht einmal ganz herum (nach oben über den Kopf), dann Feuer aufs Tor
        const w = -b.fxDX * Math.PI * 2 / 0.62, a = w * dt, c = dcos(a), s = dsin(a), vx = b.vx;
        b.vx = vx * c - b.vy * s; b.vy = vx * s + b.vy * c; b.fxBX += Math.abs(a);
        if (b.fxBX >= Math.PI * 2) { b.fxP = 2; aim(b, ziel.x, ziel.y, 1450); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.4;
    },
    preis(st, p) { p.vx = -p.dir * 420; p.vy = Math.min(p.vy, -260); p.onG = false; p.stun = Math.max(p.stun, 0.3); ev(st, { t: "burn", i: p.i, x: p.x, y: p.y }); },
  },
};
