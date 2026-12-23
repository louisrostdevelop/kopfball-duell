// Super Bassdrop: steigt kurz, bleibt stehen, dann im Takt zuckend aufs Tor. Wer abwehrt, wird weggeblasen
import { aim, clamp, dhypot, ev } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b) { aim(b, b.x + p.dir * 260, 250, 950); },   // schwebt tiefer: mit einem Sprung erreichbar
    flug(st, b, dt, ziel) {
      if (b.fxP === 0 && b.fxT > 0.3) { b.fxP = 1; b.vx = 0; b.vy = 0; ev(st, { t: "drop", x: b.x, y: b.y }); }
      if (b.fxP === 1) { b.vx = 0; b.vy = 0; if (b.fxT > 0.75) { b.fxP = 2; ev(st, { t: "launch", x: b.x, y: b.y }); } }
      if (b.fxP === 2) {
        const ph = Math.floor(b.fxT / 0.13);
        if (ph !== b.fxK) { b.fxK = ph; ev(st, { t: "zap", x: b.x, y: b.y }); }
        aim(b, ziel.x, ziel.y, 700);
        const ax = b.vx / 700, ay = b.vy / 700, s = (ph % 2 ? 1 : -1) * (b.fxO ? -1 : 1) * 300 * clamp(dhypot(ziel.x - b.x, ziel.y - b.y) / 450, 0.25, 1);   // kurz vor dem Tor ruhiger
        b.vx += -ay * s; b.vy += ax * s;
      }
      return b.fxT > 2.4;
    },
    preis(st, p, b, away) { p.vx = away * 520; p.knock = Math.max(p.knock, 0.35); ev(st, { t: "bass", i: p.i, x: p.x, y: p.y }); },
  },
};
