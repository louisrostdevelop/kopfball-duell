// Super Regenwolke: flacher Bogen aufs Tor. Wer abwehrt, wird traurig und langsam
import { aim, ev } from "../../werkzeug.js";

export default {
  super: {
    phasen: false, schwerkraft: 0.25,
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y - 40, 1250); },
    flug: (st, b) => b.fxT > 1.7,
    preis(st, p) { p.sadT = Math.max(p.sadT || 0, 1.5); ev(st, { t: "sad", i: p.i, x: p.x, y: p.y }); },
  },
};
