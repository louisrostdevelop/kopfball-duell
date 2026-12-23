// Super Eis: flacher Bogen aufs Tor. Wer abwehrt, friert kurz ein
import { aim, ev } from "../../werkzeug.js";

export default {
  super: {
    phasen: false, schwerkraft: 0.25,
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y - 40, 1300); },
    flug: (st, b) => b.fxT > 1.6,
    preis(st, p) { p.frz = Math.max(p.frz, 1.1); p.frzS = Math.max(p.frzS || 0, 1.1); ev(st, { t: "freeze", i: p.i, x: p.x, y: p.y }); },   // frzS: nicht abtaubar (Eisblock)
  },
};
