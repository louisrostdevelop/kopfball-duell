// Super Steinschlag: steigt hoch, fällt als Stein vor dem Tor ein (wirft um, wer daneben steht) und rollt schwer weiter.
// Wer abwehrt, wird weggestoßen
import { G, aim, einschlag, ev } from "../../werkzeug.js";

export default {
  super: {
    schwerkraft: b => (b.fxP === 3 ? 1 : 0),
    start(st, p, b, ziel) { b.vx = 0; b.vy = -2300; b.fxTX = ziel.x; b.fxTY = G; },
    flug(st, b, dt, ziel) {
      const side = b.fxO ? -1 : 1;
      if (b.fxP === 0 && b.y < -230) {
        b.fxP = 2;
        b.x = ziel.x - side * 430; b.y = -240; aim(b, ziel.x - side * 160, G, 1500); ev(st, { t: "launch", x: b.x, y: 0 });
      }
      if (b.fxP === 3) { b.vx = side * 760; if (b.fxT > b.fxTY) return true; }
      return (b.fxP === 0 && b.fxT > 1.2) || b.fxT > 3.2;
    },
    verdeckt: b => b.fxP === 0,
    preis(st, p, b, away) { p.vx = away * 420; p.stun = Math.max(p.stun, 0.35); ev(st, { t: "bonk", i: p.i, x: p.x, y: p.y }); },
    boden(st, b) {
      if (b.fxP === 2) { einschlag(st, b); b.fxP = 3; b.fxTY = b.fxT + 0.9; b.vy = 0; }   // ab hier rollt er
      return b.fxP === 3;
    },
  },
};
