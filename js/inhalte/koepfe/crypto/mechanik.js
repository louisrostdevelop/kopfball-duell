// Super Pump and Dump: steigt in Stufen, dann steil ins Tor. Wer abwehrt, wird weggestoßen
import { aim, ev } from "../../werkzeug.js";

export default {
  super: {
    start(st, p, b) { b.vx = p.dir * 380; b.vy = -760; },
    flug(st, b, dt, ziel) {
      if (b.fxP === 0) {
        const side = b.fxO ? -1 : 1, ph = Math.floor(b.fxT / 0.16);
        b.vx = side * 380; b.vy = ph % 2 ? -60 : -760;
        if (b.fxT > 0.95 || b.y < 90 || Math.abs(ziel.x - b.x) < 360) { b.fxP = 1; aim(b, ziel.x, ziel.y + 30, 1600); ev(st, { t: "launch", x: b.x, y: b.y }); }   // nah am Tor früher los (sonst Lattenecke)
      }
      return b.fxT > 2.4;
    },
    preis(st, p, b, away) { p.vx = away * 320; p.stun = Math.max(p.stun, 0.45); ev(st, { t: "rug", i: p.i, x: p.x, y: p.y }); },
  },
};
